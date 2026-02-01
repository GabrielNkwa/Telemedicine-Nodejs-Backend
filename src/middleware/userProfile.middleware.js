// middleware/checkUserProfile.middleware.js
import UserProfile from "../models/users/userProfile.model.js";

export default async function checkUserProfile(request, reply) {
  try {
    const userId = request.user._id; // make sure your auth attaches MongoDB _id

    const profile = await UserProfile.findOne({ user_id: userId });
    if (!profile) {
      return reply.code(403).send({
        success: false,
        message: "You must create a profile before performing this operation"
      });
    }

    // if profile exists, continue
  } catch (err) {
    console.error("checkUserProfile middleware error:", err);
    return reply.code(500).send({
      success: false,
      message: "Internal Server Error"
    });
  }
}
