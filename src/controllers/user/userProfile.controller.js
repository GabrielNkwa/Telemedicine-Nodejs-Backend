import UserProfile from "../../models/users/userProfile.model.js";
import User from "../../models/users/user.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";

export const createProfile = async (request, reply) => {
  try {
    const user = request.user;
    const userId = user._id;

    if (!user.is_email_verified) {
      return reply.code(400).send({ success: false, message: "Verify your email address first" });
    }
    if (!user.is_phone_verified) {
      return reply.code(400).send({ success: false, message: "Verify your phone number first" });
    }

    const existingProfile = await UserProfile.findOne({ user_id: userId });
    if (existingProfile) {
      return reply.code(400).send({ success: false, message: "Profile already exists" });
    }

    console.log("Request body:", request.body);

    const {
      first_name,
      last_name,
      middle_name, // optional
      date_of_birth,
      gender,
      bio,
      location_country,
      location_state,
      location_city,
      location_address,
      postal_code,
      preferred_language,
      timezone
    } = request.body;

    // collect missing required fields
    const missingFields = [
      !first_name && "first_name",
      !last_name && "last_name",
      !preferred_language && "preferred_language",
      !timezone && "timezone",
      !date_of_birth && "date_of_birth",
      !gender && "gender",
      !bio && "bio",
      !location_country && "location_country",
      !location_state && "location_state",
      !location_city && "location_city",
      !location_address && "location_address",
      !postal_code && "postal_code"
    ].filter(Boolean);

    if (missingFields.length > 0) {
      return reply.code(400).send({
        success: false,
        message: "Some required fields are missing",
        missingFields
      });
    }

    let profile_photo_url = { url: "", publicId: "" };
    if (request.file) {
      const { url, publicId } = await uploadToCloudinary(request.file.path);
      profile_photo_url = { url, publicId };
    }

    console.log("Profile photo URL:", profile_photo_url);

    // build profile data
    const profileData = {
      user_id: userId,
      first_name,
      last_name,
      date_of_birth,
      gender,
      bio,
      location_country,
      location_state,
      location_city,
      location_address,
      postal_code,
      preferred_language,
      timezone,
      profile_photo_url
    };

    // only add middle_name if present
    if (middle_name) {
      profileData.middle_name = middle_name;
    }

    const newProfile = await UserProfile.create(profileData);

    console.log("New profile created:", newProfile);

    fs.unlinkSync(request.file.path);

    return reply.code(201).send({
      success: true,
      message: "Profile created successfully",
      data: newProfile
    });

  } catch (error) {
    console.error("Create profile error:", error);
    return reply.code(500).send({ success: false, message: "Internal Server Error" });
  }
};


export const getProfile = async (request, reply) => {
  try {
    const profile = await UserProfile.findOne({ user_id: request.user.user_id });
    if (!profile) return reply.code(404).send({ error: 'Profile not found' });

    reply.send({ profile });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};
