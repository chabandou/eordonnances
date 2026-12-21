import mongoose from "mongoose";

const Schema = mongoose.Schema;

// Canonical Rx shape: one sub-schema per section and item, no _id on either.
// `alternative` stays Mixed because it recurses into itself; Zod validates it.
const rxItemSchema = new Schema(
  {
    name: { type: String, required: true },
    dosage: String,
    quantity: String,
    instructions: [String],
    note: String,
    alternative: { type: [Schema.Types.Mixed] },
  },
  { _id: false },
);

const rxSectionSchema = new Schema(
  {
    title: { type: String, default: null },
    items: [rxItemSchema],
  },
  { _id: false },
);

const diseaseSchema = new Schema({
  disease: {
    name: { type: String, required: true },
    specialty: {
      type: Schema.Types.Mixed,
      required: true,
    },
    definition: {
      type: String,
      required: true,
    },
  },
  Rx: [rxSectionSchema],
  Dx: [
    {
      type: Schema.Types.ObjectId,
      ref: "Dx",
    },
  ],
  DDx: {
    type: Schema.Types.ObjectId,
    ref: "DDx",
  },
});

const Disease = mongoose.models.Disease || mongoose.model("Disease", diseaseSchema) ;

export default Disease;



// const diseaseSchema = new Schema({
//   disease: {
//     name: { type: String, required: true },
//     specialty: {
//       type: Schema.Types.Mixed,
//       required: true,
//     }
//   },
//   Rx: [
//     {
//       name: {
//         type: String,
        
//       },
//       dosage: {
//         type: String,
        
//       },
//       quantity: {
//         type: String,
        
//       },
//     },
//   ],
//   Dx: [
//     {
//       type: Schema.Types.ObjectId,
//       ref: "Dx",
//     },
//   ],
//   DDx: {
//     type: Schema.Types.ObjectId,
//     ref: "DDx",
//   },
// });