import PatientInsurance from "../../models/insurance/patientIns.model.js"
import UserRole from "../../models/users/userRole.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";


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

        const insurance = new PatientInsurance(request.body);
        await insurance.save();
        return reply.code(201).send(insurance);

    } catch (err) {
        return reply.code(500).send({ error: "Server error", details: err.message });
    }
};


// Get insurance by patient
export const getPatientInsurance = async (request, reply) => {
    try {
        const userId = request.user._id;
        const role = await UserRole.findOne({user_d: userId});

        if (!role || (role.role_type !== "patient" && role.role_type !== "admin")) {
            return reply.code().send({ error: "Patient or amdin role required" })
        }

        if (role.role_type === "patient") {
            const patient = await PatientInsurance.findOne({ patient_id: userId });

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
        return reply.code(500).send({ error: "Server error", details: err.message });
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

        const insurance = await PatientInsurance.findByIdAndUpdate(
            request.params.id,
            request.body,
            { new: true }
        );

        if (!insurance) return reply.code(404).send({ error: "Not found" });
        return reply.send(insurance);

    } catch (err) {
        return reply.code(500).send({ error: "Server error", details: err.message });
    }
};


// Delete insurance
export const deleteInsurance = async (request, reply) => {
    try {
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
        return reply.code(500).send({ error: "Server error", details: err.message });
    }
};
