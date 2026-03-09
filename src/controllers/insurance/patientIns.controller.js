import PatientInsurance from "../../models/insurance/patientIns.model.js"
import UserRole from "../../models/users/userRole.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import cloudinary from "cloudinary";
import fs from "fs"
import PatientProfile from "../../models/userProfiles/patientProfile.model.js";

export const createInsurance = async (request, reply) => {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("create_patient_insurance")) {
            return reply.code(403).send({ error: "You are not authorized to create patient insurance record." });
        }

        // Hash sensitive fields before saving
        if (request.body.policy_number) {
            request.body.policy_number = await request.server.bcrypt.hash(request.body.policy_number);
        }

        if (request.body.group_number) {
            request.body.group_number = await request.server.bcrypt.hash(request.body.group_number);
        }

        const {
            patient_id,
            insurance_provider_id,
            policy_holder_name,
            policy_holder_relationship,
            policy_number,
            group_number,
            policy_start_date,
            policy_end_date,
            is_primary,
            copay_amount,
            deductible_amount,
            deductible_met_amount,
            out_of_pocket_max,
            out_of_pocket_spent,
            coverage_details
        } = request.body;


        let insurance_card_front_url = { url: "", publicId: "" };
        let insurance_card_back_url = { url: "", publicId: "" };

        if (request.file) {
            const allowedFields = new Set(["insurance_card_front_url", "insurance_card_back_url"]);
            if (!allowedFields.has(request.file.fieldname)) {
                if (request.file.path) fs.unlinkSync(request.file.path);
                return reply.code(400).send({ error: "Invalid insurance card field name" });
            }

            const { url, publicId } = await uploadToCloudinary(request.file.path);
            if (request.file.fieldname === "insurance_card_front_url") {
                insurance_card_front_url = { url, publicId };
            } else if (request.file.fieldname === "insurance_card_back_url") {
                insurance_card_back_url = { url, publicId };
            }
        }

        const patientInsuranceData = {
            patient_id,
            insurance_provider_id,
            policy_holder_name,
            policy_holder_relationship,
            policy_number,
            group_number,
            policy_start_date,
            policy_end_date,
            is_primary,
            copay_amount,
            deductible_amount,
            deductible_met_amount,
            out_of_pocket_max,
            out_of_pocket_spent,
            coverage_details,
            insurance_card_front_url,
            insurance_card_back_url
        };

        const insurance = new PatientInsurance(patientInsuranceData);
        await insurance.save();

        if (request.file) {
            fs.unlinkSync(request.file.path);
        }

        return reply.code(201).send(insurance);

    } catch (err) {
        console.log("Create insurance error", err.message)
        return reply.code(500).send({ error: "Server error"});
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

// Update insurance
export const updateInsurance = async (request, reply) => {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("update_patient_insurance")) {
            return reply.code(403).send({ error: "You are not authorized to update patient insurance record." });
        }

        // Hash sensitive fields if they are being updated
        if (request.body.policy_number) {
            request.body.policy_number = await request.server.bcrypt.hash(request.body.policy_number);
        }
        if (request.body.group_number) {
            request.body.group_number = await request.server.bcrypt.hash(request.body.group_number);
        }

        const existingPatientInsurance = await PatientInsurance.findById(request.params.id)

        if (!existingPatientInsurance) {
          return reply.code(404).send({ success: false, message: "Profile not found" });
        }

        // handle file upload
        if (request.file) {
            // delete old image from Cloudinary if exists
            const field = request.file.fieldname;
            const filePath = request.file.path;
            
            try {
                if (!["insurance_card_front_url", "insurance_card_back_url"].includes(field)) {
                    return reply.code(400).send({ error: "Invalid insurance card field name" });
                }

                const existingPublicId = existingPatientInsurance[field]?.publicId;
                const { url, publicId } = await uploadToCloudinary(filePath);
                request.body[field] = { url, publicId };

                if (existingPublicId) {
                    try {
                        await cloudinary.v2.uploader.destroy(existingPublicId);
                        console.log("🗑 Deleted old Cloudinary image:", existingPublicId);
                    } catch (err) {
                        console.error("⚠️ Failed to delete old Cloudinary image:", err);
                    }
                }
            } finally {
                if (filePath) {
                    await fs.promises.unlink(filePath).catch(() => {});
                }
            }
        }

        const insurance = await PatientInsurance.findByIdAndUpdate(
            request.params.id,
            request.body,
            { new: true }
        );

        if (!insurance) return reply.code(404).send({ error: "Not found" });
        return reply.send(insurance);

    } catch (err) {
        console.log("Update patient insurance error", err.message)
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
