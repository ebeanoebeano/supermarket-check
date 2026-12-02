import mongoose from "mongoose";

export interface ITicketMessage {
  sender: "user" | "admin" | "system"; // who sent it
  senderId?: mongoose.Types.ObjectId; // ref to User or Admin (if separate)
  content: string;
  attachments?: string[]; // Cloudinary/S3 URLs
  createdAt: Date;
}

export interface ITicket {
  ticketNumber: string; // Human-readable: TKT-YYMMDD-XXXX
  userId: mongoose.Types.ObjectId; // ref: "User"
  orderId?: mongoose.Types.ObjectId; // ref: "Order" — common link
  productId?: mongoose.Types.ObjectId; // ref: "Item" — if specific product
  subject: string;
  priority: "low" | "medium" | "high" | "urgent";
  type:
    | "order"
    | "product"
    | "delivery"
    | "refund"
    | "return"
    | "general"
    | "other";
  status: "open" | "in-progress" | "waiting-customer" | "resolved" | "closed";
  messages: ITicketMessage[];
  assignedTo?: mongoose.Types.ObjectId; // ref: "User" (admin/agent)
  resolvedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new mongoose.Schema<ITicketMessage>(
  {
    sender: {
      type: String,
      enum: ["user", "admin", "system"],
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "messages.sender", // dynamic ref: User if user/admin, or skip for system
      sparse: true,
    },
    content: { type: String, required: true },
    attachments: [{ type: String }], // URLs
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const ticketSchema = new mongoose.Schema<ITicket>(
  {
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      sparse: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      sparse: true,
    },
    subject: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    type: {
      type: String,
      enum: [
        "order",
        "product",
        "delivery",
        "refund",
        "return",
        "general",
        "other",
      ],
      default: "general",
      index: true,
    },
    status: {
      type: String,
      enum: ["open", "in-progress", "waiting-customer", "resolved", "closed"],
      default: "open",
    },
    messages: [messageSchema],
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // assuming admins are Users with role: "admin"
      sparse: true,
    },
    resolvedAt: Date,
    closedAt: Date,
  },
  { timestamps: true },
);

// Auto-generate ticketNumber (pre-save hook)
ticketSchema.pre("save", async function () {
  if (this.isNew) {
    const year = new Date().getFullYear().toString().slice(-2);
    const count = await mongoose.models.Ticket.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });
    this.ticketNumber = `TKT-${year}${(count + 1).toString().padStart(4, "0")}`;
  }
});

// Indexes for common queries
ticketSchema.index({ status: 1, createdAt: -1 }); // User's open tickets
ticketSchema.index({ status: 1, priority: -1, createdAt: -1 }); // Admin dashboard sorting

export default mongoose.models.Ticket ||
  mongoose.model<ITicket>("Ticket", ticketSchema);
