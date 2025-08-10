import { Schema, model, Document } from "mongoose";
import { Types } from "mongoose";

export interface ITask extends Document {
  boardId: Types.ObjectId;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  createdAt: Date;
}

const TaskSchema = new Schema<ITask>({
  boardId: { 
    type: Schema.Types.ObjectId, 
    ref: "Board", 
    required: true 
},
  title: { 
    type: String, 
    required: true 
},
  description: { 
    type: String 
},
  status: { 
    type: String, 
    enum: ["todo", "in-progress", "done"], 
    default: "todo" 
},
  createdAt: { 
    type: Date, 
    default: Date.now 
}
});

export default model<ITask>("Task", TaskSchema);
