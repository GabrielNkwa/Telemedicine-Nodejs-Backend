import UserProfile from "../../models/users/userProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";

import cloudinary from "cloudinary"; 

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

    if (request.file && request.file.path) {
      fs.unlinkSync(request.file.path);
    }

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

export const updateProfile = async (request, reply) => {
  try {
    const user = request.user;
    const userId = user._id;

    if (!user.is_email_verified) {
      return reply.code(400).send({ success: false, message: "Verify your email address first" });
    }
    if (!user.is_phone_verified) {
      return reply.code(400).send({ success: false, message: "Verify your phone number first" });
    }

    // find existing profile
    const existingProfile = await UserProfile.findOne({ user_id: userId });
    if (!existingProfile) {
      return reply.code(404).send({ success: false, message: "Profile not found" });
    }

    // 🔹 Ownership check: only creator can update 
    if (String(existingProfile.user_id) !== String(userId)) { 
      return reply.code(403).send({ 
        success: false, 
        message: "You are not authorized to update this profile" 
      }); 
    }

    console.log("Request body for update:", request.body);

    // destructure fields from body
    const {
      first_name,
      last_name,
      middle_name,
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

    // build update object
    const updateData = {
      ...(first_name && { first_name }),
      ...(last_name && { last_name }),
      ...(middle_name && { middle_name }),
      ...(date_of_birth && { date_of_birth }),
      ...(gender && { gender }),
      ...(bio && { bio }),
      ...(location_country && { location_country }),
      ...(location_state && { location_state }),
      ...(location_city && { location_city }),
      ...(location_address && { location_address }),
      ...(postal_code && { postal_code }),
      ...(preferred_language && { preferred_language }),
      ...(timezone && { timezone })
    };

    // handle file upload
    if (request.file) {
      // delete old image from Cloudinary if exists
      if (existingProfile.profile_photo_url?.publicId) {
        try {
          await cloudinary.v2.uploader.destroy(existingProfile.profile_photo_url.publicId);
          console.log("🗑 Deleted old Cloudinary image:", existingProfile.profile_photo_url.publicId);
        } catch (err) {
          console.error("⚠️ Failed to delete old Cloudinary image:", err);
        }
      }

      // upload new image
      const { url, publicId } = await uploadToCloudinary(request.file.path);
      updateData.profile_photo_url = { url, publicId };

      // remove temp file
      if (request.file && request.file.path) {
        fs.unlinkSync(request.file.path);
      }
    }

    // update profile
    const updatedProfile = await UserProfile.findOneAndUpdate(
      { user_id: userId },
      { $set: updateData },
      { new: true }
    );

    console.log("✅ Profile updated:", updatedProfile);

    return reply.code(200).send({
      success: true,
      message: "Profile updated successfully",
      data: updatedProfile
    });

  } catch (error) {
    console.error("Update profile error:", error);
    return reply.code(500).send({ success: false, message: "Internal Server Error" });
  }
};


export const getProfile = async (request, reply) => {
  try {
    const profile = await UserProfile.findOne({ user_id: request.user._id });
    if (!profile) return reply.code(404).send({ error: 'Profile not found' });

    return profile;
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};
