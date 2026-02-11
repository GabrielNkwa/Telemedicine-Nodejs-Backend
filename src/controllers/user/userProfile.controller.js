import UserProfile from "../../models/users/userProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";
import UserRole from "../../models/users/userRole.model.js"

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

    if (request.file) {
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

export const getUsersProfile = async (request, reply) => {
  try {
    const excludedRoles = ["patient", "admin"];

    // Extract filter role from query params
    const { search } = request.query || {};
    const queryKeys = Object.keys(request.query || {});
    let filterRole = null;
    
    if (queryKeys.length > 0 && queryKeys[0] !== "search") {
      filterRole = queryKeys[0].toLowerCase(); // normalize
    }

    // Block excluded roles
    if (filterRole && excludedRoles.includes(filterRole)) {
      return reply.code(403).send({ error: "Access denied for this role" }); 
    }

    // Build role query
    let roleQuery = {};
    if (filterRole) {
      roleQuery.role_type = filterRole;
    } else {
      roleQuery.role_type = { $nin: excludedRoles };
    }

    // Get userIds for allowed roles
    const roles = await UserRole.find(roleQuery).select("user_id role_type");
    const userIds = roles.map(r => r.user_id);

    // Build profile query
    let profileQuery = { user_id: { $in: userIds } };

    // Add search filter if provided
    if (request.query.search) {
      const searchRegex = new RegExp(request.query.search, "i"); // case-insensitive
      profileQuery.$or = [
        { first_name: searchRegex }, 
        { last_name: searchRegex }, 
        { middle_name: searchRegex }
      ]
    }

    // Fetch profiles for those userIds
    const profiles = await UserProfile.find(profileQuery);
    if (!profiles || profiles.length === 0) return reply.code(404).send({ error: 'Profiles not found' });

    return profiles;
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const getProfile = async (request, reply) => {
  try {
    const { user_id } = request.params;
    // Check if user has excluded role
    const role = await UserRole.findOne({ user_id });
    if (role && ["patient", "admin"].includes(role.role_type)) {
      return reply.code(403).send({ error: "Access denied for this role" });
    }

    const profile = await UserProfile.findOne({ user_id });
    if (!profile) return reply.code(404).send({ error: 'Profile not found' });

    return profile;
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: 'Internal Server Error' });
  }
};
