import mongoose, { Schema } from "mongoose";

export const User = mongoose.models.Users || mongoose.model("Users", new Schema({
  name: String,
  email: String,
  upi: String,
  password: String,
  googlesub: String,
  trips: [{ trcode: String, freezed: Boolean }]
}));

export const Trip = mongoose.models.trips || mongoose.model("trips", new Schema({
  tripName: String,
  tripCode: String,
  freezed: Boolean,
  members: [{ uid: String, name: String }]
}));

export const Expense = mongoose.models.expensemodel || mongoose.model("expensemodel", new Schema({
  tripCode: String,
  transactions: [{
    paidby: String,
    payerid: String,
    amount: Number,
    paidfor: String
  }]
}, { timestamps: true }));

export const NetBalance = mongoose.models.netbalances || mongoose.model("netbalances", new Schema({
  uid: String,
  balances: [{ tripCode: String, amt: Number }]
}));

export const Settlement = mongoose.models.settlements || mongoose.model("settlements", new Schema({
  tripCode: String,
  s: [{ p: String, r: String, amt: Number, paid: Boolean }]
}));

export const PasswordToken = mongoose.models.passtokens || mongoose.model("passtokens", new Schema({
  email: String,
  hashtoken: String,
  expiresAt: Number
}));

export async function connectDatabase(uri: string) {
  await mongoose.connect(uri);
}
