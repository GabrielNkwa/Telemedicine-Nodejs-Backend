import Medication from "../../models/presAndMeds/medications.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import fs from "fs";
import cloudinary from "cloudinary";

// Fields allowed during creation and update
const allowedFields = [
  "medication_name",
  "generic_name",
  "organization_id",
  "brand_names",
  "drug_class",
  "controlled_substance_schedule",
  "forms_available",
  "strengths_available",
  "manufacturer",
  "description",
  "indications",
  "contraindications",
  "side_effects",
  "interactions",
  "pregnancy_category",
  "requires_prescription"
];

// Utility to pick only whitelisted fields
function pickFields(source, allowed) {
  return Object.fromEntries(
    Object.entries(source).filter(([key]) => allowed.includes(key))
  );
}

// Create a new medication
export async function createMedication(request, reply) {
  try {
    const userId = request.user.id;
    const { organization_id } = request.body;

    if (!organization_id) {
      return reply.code(400).send({ error: "Missing required field: organization_id" })
    }

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: organization_id,
      user_id: userId 
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("create_org_medication")) {
            return reply.code(403).send({ error: "You are not authorized to create medications." });
        }
    }

    const safeBody = pickFields(request.body, allowedFields);

    // handle multiple file uploads
    let image_url = [];
    const files = Array.isArray(request.file)
      ? request.file
      : request.file
        ? [request.file]
        : [];
    if (files.length > 0) {
      for (const file of files) {
        const { url, publicId } = await uploadToCloudinary(file.path);
        image_url.push({ url, publicId });
        fs.unlinkSync(file.path); // cleanup temp file
      }
    }

    const medication = new Medication({
      ...safeBody,
      image_url,
      created_by: request.user._id
    });

    await medication.save();
    return reply.code(201).send(medication);
  } catch (err) {
    request.log.error(err, "Failed to create medication");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Update medication with ownership check
export async function updateMedication(request, reply) {
  try {
    const userId = request.user.id;
    const { id } = request.params;

    if (!id) {
      return reply.code(400).send({ error: "Missing required field: organization id" })
    }

    const orgId =
      request.organization_id ||
      request.params.organization_id ||
      request.body?.organization_id;

    if (!orgId) {
      return reply.code(400).send({ error: "Missing required field: organization_id" });
    }

    const org_owner = await Organization.findOne({
      _id: orgId,
      created_by: userId
    });

    const org_member = await OrganizationMember.findOne({
      organization_id: orgId,
      user_id: userId
    });

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("update_org_medication")) {
          return reply.code(403).send({ error: "You are not authorized to update medications." });
      }
    }

    const medication = await Medication.findOne({
        medication_id: id,
        organization_id: orgId
    });

    if (!medication) {
      return reply.code(404).send({ error: "Medication not found" });
    }

    const safeUpdates = pickFields(request.body, allowedFields);
    
    // handle new file uploads
    const files = Array.isArray(request.file)
      ? request.file
      : request.file
        ? [request.file]
        : [];
    if (files.length > 0) {
      for (const img of medication.image_url) {
        if (img.publicId) {
          try {
            await cloudinary.v2.uploader.destroy(img.publicId);
          } catch (err) {
            request.log.warn(err, "Failed to delete old Cloudinary image");
          }
        }
      }

      // upload new images
      let newImages = [];
      for (const file of files) {
        const { url, publicId } = await uploadToCloudinary(file.path);
        newImages.push({ url, publicId });
        fs.unlinkSync(file.path);
      }
      safeUpdates.image_url = newImages;
    }
    
    Object.assign(medication, safeUpdates);

    await medication.save();
    return reply.code(200).send(medication);
  } catch (err) {
    request.log.error(err, "Failed to update medication");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get medications with search + pagination
export async function getMedications(request, reply) {
  try {
    const { search, page = 1, limit = 10 } = request.query || {};

    // Base query: only active medications
    let query = { is_active: true };

    // Add search filter if provided
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      query.$or = [
        { medication_name: searchRegex },
        { generic_name: searchRegex },
        { brand_names: searchRegex },
        { drug_class: searchRegex },
        { manufacturer: searchRegex }
      ];
    }

    // Pagination setup
    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    // Count total
    const totalMedications = await Medication.countDocuments(query);

    // Fetch with pagination
    const medications = await Medication.find(query)
      .sort({ created_at: -1, _id: -1 })
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalMedications / limitPerPage);

    return {
      data: medications,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalMedications,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    request.log.error(err, "Failed to fetch medications");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get medication by ID
export async function getMedicationById(request, reply) {
    try {
        const medication = await Medication.findOne({ medication_id: request.params.id });
        if (!medication) {
            return reply.code(404).send({ error: "medication not found" });
        }
        return medication;
      } catch (err) {
        request.log.error(err, "Failed to fetch medication");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Delete medication with ownership check
export async function deleteMedication(request, reply) {
  try {
    const userId = request.user.id;
    const { id } = request.params;

    if (!id) {
      return reply.code(400).send({ error: "Missing required field: organization id" })
    }

    const orgId =
      request.organization_id ||
      request.params.organization_id ||
      request.body?.organization_id;

    if (!orgId) {
      return reply.code(400).send({ error: "Missing required field: organization_id" });
    }

    const org_owner = await Organization.findOne({
      _id: orgId,
      created_by: userId
    });

    const org_member = await OrganizationMember.findOne({
      organization_id: orgId,
      user_id: userId
    });

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("delete_org_medication")) {
        return reply.code(403).send({ error: "You are not authorized to delete medications." });
      }
    }

    const medication = await Medication.findOne({
      medication_id: id,
      organization_id: orgId
    });

    if (!medication) {
      return reply.code(404).send({ error: "Medication not found" });
    }

    await medication.deleteOne();
    return reply.code(204).send();
  } catch (err) {
    request.log.error(err, "Failed to delete medication");
    return reply.code(500).send({ error: "Internal server error" });
  }
}
