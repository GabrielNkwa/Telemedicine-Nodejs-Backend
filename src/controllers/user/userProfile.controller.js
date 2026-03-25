import UserProfile from "../../models/users/userProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import fs from "fs";
import UserRole from "../../models/users/userRole.model.js"

import DoctorProfile from "../../models/userProfiles/doctorProfile.model.js"
import NurseProfile from "../../models/userProfiles/nurseProfile.model.js"
import CounselorProfile from "../../models/userProfiles/counselorProfile.model.js"
import PharmacistProfile from "../../models/userProfiles/pharmacistProfile.model.js"
import SocialWorkerProfile from "../../models/userProfiles/socialworkerProfile.model.js"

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

    // console.log("Request body:", request.body);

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

    // console.log("Profile photo URL:", profile_photo_url);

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

    // console.log("New profile created:", newProfile);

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

    // console.log("Request body for update:", request.body);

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

    // console.log("✅ Profile updated:", updatedProfile);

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

    const { search, filter, page = 1, limit = 10 } = request.query || {};
    const filterRole = filter ? filter.toLowerCase() : null;

    if (filterRole && excludedRoles.includes(filterRole)) {
      return reply.code(403).send({ error: "Access denied for this role" });
    }

    const roleQuery = filterRole
      ? { role_type: filterRole }
      : { role_type: { $nin: excludedRoles } };

    const roles = await UserRole.find(roleQuery).select("user_id role_type");
    const userIds = roles.map(r => r.user_id);

    let profileQuery = { user_id: { $in: userIds } };

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      profileQuery.$or = [
        { first_name: searchRegex },
        { last_name: searchRegex },
        { middle_name: searchRegex }
      ];
    }

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    const totalProfiles = await UserProfile.countDocuments(profileQuery);

    const profiles = await UserProfile.find(profileQuery)
      .sort({ created_at: -1, _id: -1 })
      .populate("user_id", "email username")
      .skip(skip)
      .limit(limitPerPage);

    // Build role lookup
    const roleByUserId = new Map(roles.map(r => [String(r.user_id), r]));

    // Collect user_ids by role
    const userIdsByRole = {
      doctor: [],
      nurse: [],
      counselor: [],
      pharmacist: [],
      social_worker: []
    };

    roles.forEach(r => {
      if (userIdsByRole[r.role_type]) {
        userIdsByRole[r.role_type].push(r.user_id);
      }
    });

    // Batch fetch role profiles
    const [
      doctorProfiles,
      nurseProfiles,
      counselorProfiles,
      pharmacistProfiles,
      socialWorkerProfiles
    ] = await Promise.all([
      DoctorProfile.find({ user_id: { $in: userIdsByRole.doctor } }),
      NurseProfile.find({ user_id: { $in: userIdsByRole.nurse } }),
      CounselorProfile.find({ user_id: { $in: userIdsByRole.counselor } }),
      PharmacistProfile.find({ user_id: { $in: userIdsByRole.pharmacist } }),
      SocialWorkerProfile.find({ user_id: { $in: userIdsByRole.social_worker } })
    ]);

    // Build maps for quick lookup
    const doctorMap = new Map(doctorProfiles.map(p => [String(p.user_id), p]));
    const nurseMap = new Map(nurseProfiles.map(p => [String(p.user_id), p]));
    const counselorMap = new Map(counselorProfiles.map(p => [String(p.user_id), p]));
    const pharmacistMap = new Map(pharmacistProfiles.map(p => [String(p.user_id), p]));
    const socialWorkerMap = new Map(socialWorkerProfiles.map(p => [String(p.user_id), p]));

    // Enrich profiles using maps
    const enriched = profiles.map(profile => {
      const populatedUserId = profile.user_id?._id;
      const role = roleByUserId.get(String(populatedUserId));
      let roleProfile = null;

      switch (role?.role_type) {
        case "doctor":
          roleProfile = doctorMap.get(String(populatedUserId));
          break;
        case "nurse":
          roleProfile = nurseMap.get(String(populatedUserId));
          break;
        case "counselor":
          roleProfile = counselorMap.get(String(populatedUserId));
          break;
        case "pharmacist":
          roleProfile = pharmacistMap.get(String(populatedUserId));
          break;
        case "social_worker":
          roleProfile = socialWorkerMap.get(String(populatedUserId));
          break;
      }

      return {
        ...profile.toObject(),
        role_type: role?.role_type,
        role_profile: roleProfile ? roleProfile.toObject() : null
      };
    });

    const totalPages = Math.ceil(totalProfiles / limitPerPage);

    return {
      data: enriched,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalProfiles,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    console.error(err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const getProfile = async (request, reply) => {
  try {
    const { user_id } = request.params;

    // Check role
    const role = await UserRole.findOne({ user_id });
    if (role && ["patient", "admin"].includes(role.role_type)) {
      return reply.code(403).send({ error: "Access denied for this role" });
    }

    // Base profile
    const profile = await UserProfile.findOne({ user_id })
      .populate("user_id", "email username"); // populate user info
    if (!profile) return reply.code(404).send({ error: "Profile not found" });

    // Role-specific profile
    let roleProfile = null;
    switch (role?.role_type) {
      case "doctor":
        roleProfile = await DoctorProfile.findOne({ user_id });
        break;
      case "nurse":
        roleProfile = await NurseProfile.findOne({ user_id });
        break;
      case "counselor":
        roleProfile = await CounselorProfile.findOne({ user_id });
        break;
      case "pharmacist":
        roleProfile = await PharmacistProfile.findOne({ user_id });
        break;
      case "social_worker":
        roleProfile = await SocialWorkerProfile.findOne({ user_id: profile.user_id }); 
        break;
      default:
        break;
    }

    // Unified response
    return {
      ...profile.toObject(),
      role_type: role?.role_type,
      role_profile: roleProfile ? roleProfile.toObject() : null
    };
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

