import { Schema, model, Document } from "mongoose";

export interface IBoard extends Document {
  title: string;
  members: string[];
  createdAt: Date;
}

const BoardSchema = new Schema<IBoard>({
  title: { 
    type: String, 
    required: true 
},
  members: [{ 
        type: String 
    }],
  createdAt: { 
    type: Date, 
    default: Date.now 
}
});

export default model<IBoard>("Board", BoardSchema);
