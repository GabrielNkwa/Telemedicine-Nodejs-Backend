import PatientInsurance from "../../models/insurance/patientIns.model.js"
import UserRole from "../../models/users/userRole.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import cloudinary from "cloudinary";
import fs from "fs"
import PatientProfile from "../../models/userProfiles/patientProfile.model.js";

export const createInsurance = async (request, reply) => {
  try {
    // Only patients can create
    if (request.user.role !== "patient") {
      return reply.code(403).send({ error: "Only patients can create insurance records." });
    }

    const {
      insurance_provider_id,
      policy_holder_name,
      policy_holder_relationship,
      policy_start_date
    } = request.body;

    // ✅ Manual validation for required fields
    if (!policy_holder_name || !policy_holder_relationship || !insurance_provider_id) {
      return reply.code(400).send({
        error: "policy_holder_name, policy_holder_relationship, and insurance_provider_id are required"
      });
    }

    // ✅ Validate relationship value
    const validRelationships = ["self", "spouse", "parent", "child", "other"];
    if (!validRelationships.includes(policy_holder_relationship)) {
      return reply.code(400).send({ error: "Invalid policy_holder_relationship value" });
    }

    // ✅ Validate date format (optional, if provided)
    if (policy_start_date && isNaN(Date.parse(policy_start_date))) {
      return reply.code(400).send({ error: "Invalid policy_start_date format" });
    }

    let insurance_card_front_url = { url: "", publicId: "" };
    let insurance_card_back_url = { url: "", publicId: "" };

    if (request.file) {
      const allowedFields = new Set(["insurance_card_front_url", "insurance_card_back_url"]);
      if (!allowedFields.has(request.file.fieldname)) {
        return reply.code(400).send({ error: "Invalid insurance card field name" });
      }
      const { url, publicId } = await uploadToCloudinary(request.file.path);
      request.file.fieldname === "insurance_card_front_url"
        ? insurance_card_front_url = { url, publicId }
        : insurance_card_back_url = { url, publicId };
      await fs.promises.unlink(request.file.path).catch(() => {});
    }

    const patientInsuranceData = {
      patient_id: request.user._id,
      insurance_provider_id,
      policy_holder_name,
      policy_holder_relationship,
      policy_start_date,
      insurance_card_front_url,
      insurance_card_back_url
    };

    const insurance = new PatientInsurance(patientInsuranceData);
    await insurance.save();

    return reply.code(201).send(insurance);

  } catch (err) {
    console.error("Create insurance error", err.message);
    return reply.code(500).send({ error: "Server error" });
  }
};

export const updateInsurance = async (request, reply) => {
  try {
    const userId = request.user._id;
    const existingPatientInsurance = await PatientInsurance.findById(request.params.id);

    if (!existingPatientInsurance) {
      return reply.code(404).send({ error: "Insurance record not found" });
    }

    const role = await UserRole.findOne({
      user_id: userId,
      role_status: "active",
      role_type: { $in: ["patient", "admin"] }
    });
    
    if (!role) {
      return reply.code(403).send({ error: "User role not found" });
    }

    // Only patients and admins can update insurance records
    if (role.role_type !== "patient" && role.role_type !== "admin") {
      return reply.code(403).send({ error: "Unauthorized to update insurance records" });
    }

    // ✅ Manual validation
    const {
      policy_holder_name,
      policy_holder_relationship,
      policy_start_date,
      policy_end_date,
      is_primary,
      copay_amount,
      deductible_amount,
      deductible_met_amount,
      out_of_pocket_max,
      out_of_pocket_spent,
      coverage_details,
      is_verified,
      verified_at
    } = request.body;

    // Patient-only validation
    if (role.role_type === "patient") {
      const patientProfile = await PatientProfile.findOne({ user_id: userId })

      if (!patientProfile) {
        return reply.code(400).send({ error: "Profile required" })
      }

      if (existingPatientInsurance.patient_id.toString() !== patientProfile._id.toString()) {
        return reply.code(403).send({ error: "You can only update your own insurance records" });
      }

      if (policy_holder_relationship && !["self", "spouse", "parent", "child", "other"].includes(policy_holder_relationship)) {
        return reply.code(400).send({ error: "Invalid policy_holder_relationship value" });
      }

      if (policy_start_date && isNaN(Date.parse(policy_start_date))) {
        return reply.code(400).send({ error: "Invalid policy_start_date format" });
      }

      if (policy_end_date && isNaN(Date.parse(policy_end_date))) {
        return reply.code(400).send({ error: "Invalid policy_end_date format" });
      }

      // Strip admin-only fields
      delete request.body.copay_amount;
      delete request.body.deductible_amount;
      delete request.body.deductible_met_amount;
      delete request.body.out_of_pocket_max;
      delete request.body.out_of_pocket_spent;
      delete request.body.coverage_details;
      delete request.body.is_verified;
      delete request.body.verified_at;
    }

    // Admin-only validation
    if (role.role_type === "admin") {
      const admin = await AdminProfile.findOne({ user_id: userId });
      if (!admin) {
        return reply.code(403).send({ error: "Admin profile required" });
      }

      if (admin.admin_level !== "org_admin" && admin.admin_level !== "super_admin") {
        return reply.code(403).send({ error: "Unauthorized" });
      }

      if (!admin.permissions.includes("update_patient_insurance")) {
        return reply.code(403).send({ error: "You are not authorized to update patient insurance records." });
      }
    }

    // ✅ Handle file upload
    if (request.file) {
      const field = request.file.fieldname;
      if (!["insurance_card_front_url", "insurance_card_back_url"].includes(field)) {
        return reply.code(400).send({ error: "Invalid insurance card field name" });
      }

      const { url, publicId } = await uploadToCloudinary(request.file.path);
      request.body[field] = { url, publicId };

      const existingPublicId = existingPatientInsurance[field]?.publicId;
      if (existingPublicId) {
        await cloudinary.v2.uploader.destroy(existingPublicId).catch(() => {});
      }

      await fs.promises.unlink(request.file.path).catch(() => {});
    }

    // Build update object from allowed fields only
    const allowedPatientFields = ["policy_holder_name", "policy_holder_relationship", "policy_start_date", "policy_end_date", "is_primary"];
    const allowedAdminFields = ["copay_amount", "deductible_amount", "deductible_met_amount", "out_of_pocket_max", "out_of_pocket_spent", "coverage_details", "is_verified", "verified_at"];
    
    const updateFields = {};
    const allowedFields = role.role_type === "admin" 
      ? [...allowedPatientFields, ...allowedAdminFields] 
      : allowedPatientFields;
    
    for (const field of allowedFields) {
      if (request.body[field] !== undefined) {
        updateFields[field] = request.body[field];
      }
    }
    
    // Add file upload fields if present
    if (request.body.insurance_card_front_url) {
      updateFields.insurance_card_front_url = request.body.insurance_card_front_url;
    }
    if (request.body.insurance_card_back_url) {
      updateFields.insurance_card_back_url = request.body.insurance_card_back_url;
    }  

    const insurance = await PatientInsurance.findByIdAndUpdate(
      request.params.id,
      updateFields,
      { new: true }
    );

    return reply.send(insurance);

  } catch (err) {
    console.error("Update insurance error", err.message);
    return reply.code(500).send({ error: "Server error" });
  }
};

// Get insurance by patient
export const getPatientInsurance = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { patientId } = request.params; 
        const role = await UserRole.findOne({user_id: userId});

        if (!role || (role.role_type !== "patient" && role.role_type !== "admin")) {
            return reply.code(403).send({ error: "Patient or amdin role required" })
        }

        if (role.role_type === "patient") {
            const patientProfile = await PatientProfile.findOne({ user_id: userId })

            if (!patientProfile) {
                return reply.code(404).send({error: "Patient profile not found"})
            }

            if (patientProfile._id.toString() !== patientId.toString()) {
                return reply.code(403).send({ error: "Unauthorized" })
            }

            const patient = await PatientInsurance.findOne({ patient_id: patientId });

            if (!patient) {
                return reply.code(403).send({ error: "Unauthorized" })
            }
        }

        if (role.role_type === "admin") {
            const admin = await AdminProfile.findOne({ user_id: userId })
            if (!admin) {
                return reply.code(403).send({ error: "Admin profile required" })
            }

            if (admin.admin_level !== "org_admin" && admin.admin_level !== "super_admin") {
                return reply.code(403).send({ error: "Unauthorized" })
            }

            if (!admin.permissions.includes("read_patient_insurance")) {
                return reply.code(403).send({ error: "You are not authorized to create patient insurance record." })
            }
        }
        
        const insurance = await PatientInsurance.find({ patient_id: request.params.patientId })
            .populate("insurance_provider_id")
            .populate("patient_id");
        return insurance;
    } catch (err) {
        console.log("Get patient insurance error", err.message)
        return reply.code(500).send({ error: "Server error"});
    }
};

// Delete insurance
export const deleteInsurance = async (request, reply) => {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId })
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" })
        }

        if (!admin.permissions.includes("delete_patient_insurance")) {
            return reply.code(403).send({ error: "You are not authorized to create patient insurance record." })
        }
        const insurance = await PatientInsurance.findByIdAndDelete(request.params.id);
        if (!insurance) return reply.code(404).send({ error: "Not found" });
        return reply.send({ message: "Deleted successfully" });
    } catch (err) {
        console.log("Delete patient insurance error", err.message)
        return reply.code(500).send({ error: "Server error"});
    }
};
