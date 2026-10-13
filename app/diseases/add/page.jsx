import DiseaseForm from "./DiseaseForm";
import { sharedOpenGraph } from "@/app/libs/seo";

export const dynamic = 'force-static';

const title = "Ajouter une maladie";
const description =
    "Proposez une nouvelle maladie et son ordonnance à ajouter au guide eOrdonnances.";

export const metadata = {
    title,
    description,
    openGraph: {
        ...sharedOpenGraph,
        title,
        description,
        url: "/diseases/add",
    },
    alternates: {
        canonical: "/diseases/add",
    },
};

export default function Add() {
    return <DiseaseForm />;
}