const frontendFields = {
  "organization_name": "Sunrise Health Clinic",
  "organization_type": "clinic",
  "registration_number": "REG-CLINIC-001",
  "tax_id": "TAX-123456",
  "email": "info@sunriseclinic.com",
  "phone_number": "+2348012345678",
  "website_url": "https://www.sunriseclinic.com",
  "logo_url": {
    "url": "https://cdn.example.com/logos/sunrise.png",
    "publicId": "logo_sunrise_001"
  },
  "description": "A modern clinic providing primary healthcare services.",
  "location_address": "12 Market Road",
  "location_city": "Umuahia",
  "location_state": "Abia",
  "location_country": "Nigeria",
  "postal_code": "440001",
  "coordinates_lat": 5.532003,
  "coordinates_lng": 7.486002,
  "operating_hours": [
    "Mon-Fri: 08:00-18:00",
    "Sat: 09:00-14:00"
  ],
}

// controllers/organization.controller.js
import Organization from "../../models/organizations/organization.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js"
import fs from "fs";
import cloudinary from "cloudinary";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js"
import OrganizationMember from "../../models/organizations/orgMember.model.js";

export const createOrganization = async (request, reply) => {
  try {
    const userId = request.user._id;

    const {
      organization_name,
      organization_type,
      registration_number,
      email,
      phone_number,
      location_address,
      location_city,
      location_state,
      location_country,
      postal_code,
      website_url,
      description,
      coordinates_lat,
      coordinates_lng,
      operating_hours,
      tax_id,
      // subscription_tier_id,
      // subscription_status,
      // created_by:
    } = request.body;

    // validate required fields
    const missingFields = [
      !organization_name && "organization_name",
      !organization_type && "organization_type",
      !registration_number && "registration_number",
      !email && "email",
      !phone_number && "phone_number",
      !location_address && "location_address",
      !location_city && "location_city",
      !location_state && "location_state",
      !location_country && "location_country",
      !postal_code && "postal_code",
      !website_url && "website_url,",
      !description && "description,",
      !coordinates_lat && "coordinates_lat,",
      !coordinates_lng && "coordinates_lng,",
      !operating_hours && "operating_hours,",
      !tax_id && "tax_id,",
      // !subscription_tier_id && "subscription_tier_id",
      // !subscription_status && "subscription_status",
      // !created_by && "created_by",
      !request.file && "logo_url"
    ].filter(Boolean);

    if (missingFields.length > 0) {
      return reply.code(400).send({
        success: false,
        message: "All required fields must be provided",
        missingFields,
      });
    }

    // 🔹 Check if organization already exists 
    const existingOrgName = await Organization.findOne({ 
      organization_name
    }); 

    const existingOrgRegNum = await Organization.findOne({ 
      registration_number
    });
    
    if (existingOrgName) { 
      return reply.code(409).send({ 
        success: false, 
        message: "Organization with this name already exists", 
      }); 
    }

    if (existingOrgRegNum) {
      return reply.code(409).send({ 
        success: false, 
        message: "Organization with this registration number already exists", 
      }); 
    }

    // upload logo to Cloudinary
    const { url, publicId } = await uploadToCloudinary(request.file.path);

    const orgUser = request.user._id;

    const orgData = {
      organization_name,
      organization_type,
      registration_number,
      email,
      phone_number,
      location_address,
      location_city,
      location_state,
      location_country,
      postal_code,
      created_by: userId,
      logo_url: { url, publicId },
      website_url,
      description,
      coordinates_lat,
      coordinates_lng,
      operating_hours,
      tax_id
    }

    // create organization
    const org = new Organization(orgData);

    if (request.file && request.file.path) {
      fs.unlinkSync(request.file.path);
    }

    const savedOrg = await org.save();
    reply.code(201).send({ success: true, data: savedOrg });
  } catch (err) {
    reply.code(500).send({ success: false, error: err.message });
  }
};

export const updateOrganization = async (request, reply) => {
  try {
    const orgId = request.params.id; 
    const userId = request.user._id; 

    const allowedFields = [
      "organization_name",
      "organization_type",
      "registration_number",
      "email",
      "phone_number",
      "location_address",
      "location_city",
      "location_state",
      "location_country",
      "postal_code",
      "website_url",
      "description",
      "coordinates_lat",
      "coordinates_lng",
      "operating_hours",
      "tax_id"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (request.body[field] !== undefined) updates[field] = request.body[field];
    }

    if (Object.keys(updates).length === 0) {
      return reply.code(400).send({
        success: false,
        message: "No valid fields provided"
      });
    }

    // find existing organization
    const org_owner = await Organization.findOne({ 
      organization_id: orgId,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: orgId,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("update_organization_details")) {
        return reply.code(403).send({ error: "You are not authorized to update organization details." });
      }
    }

    // 🔹 If a new logo file is provided
    if (request.file) {
      // delete old logo from Cloudinary if it exists
      if (org.logo_url && org.logo_url.publicId) {
        await cloudinary.v2.uploader.destroy(org.logo_url.publicId);
        console.log("🗑 Deleted old Cloudinary image:", org.logo_url.publicId);

        // upload new logo
        const { url, publicId } = await uploadToCloudinary(request.file.path);
        // attach new logo info
        updates.logo_url = { url, publicId };

      }
    }

    // 🔹 Always set is_verified to false on update
    updates.is_verified = false;

    // update organization
    const updatedOrg = await Organization.findOneAndUpdate(
      { organization_id: orgId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    // clean up local file
    if (request.file && request.file.path) {
      fs.unlinkSync(request.file.path);
    }

    reply.code(200).send({ success: true, data: updatedOrg });
  } catch (err) {
    reply.code(500).send({ success: false, error: err.message });
  }
};

export const getOrganizations = async (request, reply) => {
  try {
    const orgs = await Organization.find({is_verified: true});
    return orgs;
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};

export const getOrganizationById = async (request, reply) => {
  try {
    const orgId = request.params.id;

    const org = await Organization.findOne({ organization_id: orgId });
    if (!org) return reply.code(404).send({ error: "Organization not found" });
    return org;
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};

export const getUserOrganisations = async (request, reply) => {
  try {
    const userId = request.user._id;
    const orgs = await Organization.find({ created_by: userId });
    return orgs;
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
}

export const deleteOrganization = async (request, reply) => {
  try {
    const userId = request.user._id;
    const orgId = request.params.id;

    // find existing organization
    const org_owner = await Organization.findOne({ 
      organization_id: orgId,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: orgId,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("delete_organization")) {
        return reply.code(403).send({ error: "You are not authorized to delete organization." });
      }
    }

    reply.send({ message: "Organization deleted successfully" });
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};

export const verifyOrganization = async (request, reply) => {
  try {
    const orgId = request.params.id;
    const userId = request.user._id;
    const admin = await AdminProfile.findOne({ user_id: userId });
    if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
    }

    if (!admin.permissions.includes("verify_organization")) {
        return reply.code(403).send({ error: "You are not authorized verify organization." });
    }

    const org = await Organization.findOne({ organization_id: orgId });
    if (!org) return reply.code(404).send({ error: "Organization not found" });

    org.is_verified = true;
    org.verified_by = request.user._id;
    org.verified_at = new Date();
    await org.save();

    reply.send({ success: true, data: org });
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
}