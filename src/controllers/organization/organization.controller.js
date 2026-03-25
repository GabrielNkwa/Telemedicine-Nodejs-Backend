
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
      account_name,
      account_number,
      bank_name,
      bank_branch,
      swift_code,
      iban,
      currency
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
      !description && "description",
      !operating_hours && "operating_hours",
      !tax_id && "tax_id",
      !account_name && "account_name",
      !account_number && "account_number",
      !bank_name && "bank_name",
      !currency && "currency",
      !request.file && "logo_url"
    ].filter(Boolean);

    if (missingFields.length > 0) {
      return reply.code(400).send({
        success: false,
        message: "All required fields must be provided",
        missingFields,
      });
    }

    // 🔹 Check for duplicates
    const existingOrg = await Organization.findOne({
      $or: [{ organization_name }, { registration_number }]
    });

    if (existingOrg) {
      const field = existingOrg.organization_name === organization_name 
        ? "name" : "registration number";
      return reply.code(409).send({
        success: false,
        message: `Organization with this ${field} already exists`,
      });
    }

    // upload logo to Cloudinary
    const { url, publicId } = await uploadToCloudinary(request.file.path);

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
      tax_id,
      bank_account: {
        account_name,
        account_number,
        bank_name,
        bank_branch,
        swift_code,
        iban,
        currency
      }
    };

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
      "tax_id",
      "account_name",
      "account_number",
      "bank_name",
      "bank_branch",
      "swift_code",
      "iban",
      "currency"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (request.body[field] !== undefined) {
        if (
          ["account_name", "account_number", "bank_name", "bank_branch", "swift_code", "iban", "currency"].includes(field)
        ) {
          updates[`bank_account.${field}`] = request.body[field];
        } else {
          updates[field] = request.body[field];
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      return reply.code(400).send({
        success: false,
        message: "No valid fields provided"
      });
    }

    // check authorization
    const org_owner = await Organization.findOne({
      _id: orgId,
      created_by: userId
    });

    const org_member = await OrganizationMember.findOne({
      organization_id: orgId,
      user_id: userId,
      status: "active",
    });

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("update_organization_details")) {
        return reply.code(403).send({ error: "You are not authorized to update organization details." });
      }
    }

    // 🔹 Handle logo update
    if (request.file) {
      const { url, publicId } = await uploadToCloudinary(request.file.path);
      updates.logo_url = { url, publicId };

      const existingOrg = await Organization.findById(orgId);
      if (existingOrg?.logo_url?.publicId) {
        try {
          await cloudinary.v2.uploader.destroy(existingOrg.logo_url.publicId);
        } catch (cleanupErr) {
          request.log?.warn(
            { err: cleanupErr, publicId: existingOrg.logo_url.publicId },
            "Failed to delete old Cloudinary image"
          );
        }
      }
    }

    // 🔹 Always reset verification
    updates.is_verified = false;

    const updatedOrg = await Organization.findOneAndUpdate(
      { _id: orgId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedOrg) {
      return reply.code(404).send({ success: false, error: "Organization not found" });
    }

    if (request.file && request.file.path) {
      fs.unlinkSync(request.file.path);
    }

    return reply.code(200).send({ success: true, data: updatedOrg });
  } catch (err) {
    reply.code(500).send({ success: false, error: err.message });
  }
};

export const getOrganizations = async (request, reply) => {
  try {
    const { search, filter, page = 1, limit = 10 } = request.query || {};

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    const andClauses = [{ is_verified: true }];

    // Filter by organization_type or location_country
    if (filter) {
      andClauses.push({
        $or: [
          { organization_type: filter },
          { location_country: filter }
        ]
      });
    }

    // Search by organization_name, city, or state
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      andClauses.push({
        $or: [
          { organization_name: searchRegex },
          { location_city: searchRegex },
          { location_state: searchRegex }
        ]
      });
    }

    const query = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

    // Count total matching organizations
    const totalOrgs = await Organization.countDocuments(query);

    // Fetch paginated results
    const orgs = await Organization.find(query)
      .sort({ created_at: -1, _id: -1 })
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalOrgs / limitPerPage);

    return {
      data: orgs,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalOrgs,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: "Internal server error" });
  }
};

export const getOrganizationById = async (request, reply) => {
  try {
    const orgId = request.params.id;

    const org = await Organization.findById(orgId);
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
      _id: orgId,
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

    // Delete the organization
    const deletedOrg = await Organization.findByIdAndDelete(orgId);
    if (!deletedOrg) {
      return reply.code(404).send({ error: "Organization not found" });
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

    const org = await Organization.findById(orgId);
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