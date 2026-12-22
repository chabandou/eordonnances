import Disease from "@/models/diseaseModel";
import { connectToMongoDB } from "@/app/libs/mongodb";
import { listDiseases, DISEASES_PAGE_SIZE } from "@/app/libs/diseases";
import { requireAdmin } from "@/app/libs/auth";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { validateData, searchQuerySchema, deleteDiseaseSchema } from "@/app/libs/validation/schemas";
import { isValidObjectId } from "@/app/libs/errors/errorHandler";

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Extract and validate search parameters
    const rawParams = {
      page: searchParams.get("page") ?? undefined,
      q: searchParams.get("q") ?? undefined,
      specialty: searchParams.get("specialty") ?? undefined,
    };

    const validation = validateData(searchQuerySchema, rawParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Paramètres de recherche invalides",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const { page, q, specialty } = validation.data;
    const { diseases, total, hasMore } = await listDiseases({
      q,
      specialty,
      page,
      pageSize: DISEASES_PAGE_SIZE,
    });

    return NextResponse.json({
      success: true,
      diseases,
      page,
      itemsPerPage: DISEASES_PAGE_SIZE,
      total,
      hasMore,
    });
  } catch (error) {
    console.error("GET /api/disease error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de la récupération des maladies",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const id = request.nextUrl.searchParams.get("id");

    // Validate ObjectId
    if (!id || !isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID de maladie invalide",
        },
        { status: 400 }
      );
    }

    // Validate with schema
    const validation = validateData(deleteDiseaseSchema, { id });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Paramètres invalides",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    await connectToMongoDB("deleteDisease");

    // Check if disease exists
    const disease = await Disease.findById(id);

    if (!disease) {
      return NextResponse.json(
        {
          success: false,
          message: "Maladie introuvable",
        },
        { status: 404 }
      );
    }

    // Delete disease
    await Disease.findByIdAndDelete(id);
    revalidateTag("diseases", { expire: 0 });

    return NextResponse.json(
      {
        success: true,
        message: "Maladie supprimée avec succès",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/disease error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "ID de maladie invalide",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de la suppression de la maladie",
      },
      { status: 500 }
    );
  }
}
