import { sendEmail } from "../../../libs/mail";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { validateData, createDiseaseSchema } from "@/app/libs/validation/schemas";
import { sanitizeDiseaseData } from "@/app/libs/validation/sanitize";
import { requireAdmin } from "@/app/libs/auth";
import { FR_COLLATION } from "@/app/libs/collation";
import { itemDetails, listAlternatives, normalizeRx } from "@/app/libs/rx";
import { connectToMongoDB } from "@/app/libs/mongodb";
import Disease from "@/models/diseaseModel";

export async function POST(request) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    // Parse request body
    const rawData = await request.json();

    // Sanitize input data
    const sanitizedData = sanitizeDiseaseData(rawData);

    // Canonical Rx shape before validation, so clients still sending `mdc` or category
    // objects keep working.
    const normalizedData = { ...sanitizedData, Rx: normalizeRx(sanitizedData.Rx) };

    // Validate against schema
    const validation = validateData(createDiseaseSchema, normalizedData);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Données invalides",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const validatedData = validation.data;

    // Connect to database
    await connectToMongoDB("addDisease");

    // Check if disease already exists (same collation as the unique index)
    const existingDisease = await Disease.findOne({
      "disease.name": validatedData.disease.name,
    }).collation(FR_COLLATION);

    if (existingDisease) {
      return NextResponse.json(
        {
          success: false,
          message: "Une maladie avec ce nom existe déjà",
        },
        { status: 409 }
      );
    }

    // Create new disease
    const newDisease = new Disease(validatedData);
    await newDisease.save();
    revalidateTag("diseases", { expire: 0 });

    // Send email notification (optional - don't fail if email fails)
    try {
      const rxText = normalizeRx(validatedData.Rx)
        .flatMap((section) =>
          section.items.map((item, index) => {
            const instructions = Array.isArray(item.instructions)
              ? item.instructions.join(" | ")
              : item.instructions;
            return [
              `${section.title ? `[${section.title}] ` : ""}${index + 1}. ${item.name}`,
              item.dosage && `   - Dosage: ${item.dosage}`,
              item.quantity && `   - Quantité: ${item.quantity}`,
              `   - Instructions: ${instructions || "N/A"}`,
              item.note && `   - Note: ${item.note}`,
              ...listAlternatives(item).map((alt) =>
                [`   - Alternative: ${alt.name}`, alt.dosage, alt.quantity, ...itemDetails(alt)]
                  .filter(Boolean)
                  .join(" | "),
              ),
            ]
              .filter(Boolean)
              .join("\n");
          })
        )
        .join("\n") || "Aucun médicament";

      await sendEmail({
        subject: "Nouvelle Ordonnance ajoutée",
        body: `
          Nouvelle ordonnance ajoutée avec succès.
          
          Maladie: ${validatedData.disease.name}
          Spécialité: ${validatedData.disease.specialty}
          Définition: ${validatedData.disease.definition}
          
          Médicaments (Rx):
          ${rxText}
        `,
      });
    } catch (emailError) {
      console.error("Email notification failed:", emailError);
      // Don't fail the request if email fails
    }

    return NextResponse.json(
      {
        success: true,
        message: "Maladie ajoutée avec succès",
        data: {
          id: newDisease._id,
          name: newDisease.disease.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding disease:", error);

    // Handle duplicate key error
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Une maladie avec ce nom existe déjà",
        },
        { status: 409 }
      );
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: "Erreur de validation des données",
          errors: Object.keys(error.errors).map((key) => ({
            field: key,
            message: error.errors[key].message,
          })),
        },
        { status: 400 }
      );
    }

    // Generic error
    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue lors de l'ajout de la maladie",
      },
      { status: 500 }
    );
  }
}
