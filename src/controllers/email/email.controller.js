import User from "../../models/users/user.model.js";
import jwt from "jsonwebtoken"

export const verifyEmail = async (request, reply) => {
  try {
    const { token } = request.query;
    if (!token) return reply.code(400).send({ error: "Token required" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user_id);

    if (!user) return reply.code(404).send({ error: "User not found" });
    if (user.account_status === "active") {
      return reply.code(200).send({ message: "Account already verified" });
    }

    if (user.verification_token !== token) {
      return reply.code(400).send({ error: "Token already used or invalid" });
    }

    user.account_status = "active";
    user.is_email_verified = true;
    user.verification_token = null; // expire token immediately
    await user.save();

    reply.code(200).send({ 
      success: true,
      message: "Email verified successfully" 
    });

  } catch (err) {
    console.error(err);
    reply.code(400).send({ error: "Invalid or expired token" });
  }
};
