// controllers/insuranceClaimController.js
import InsuranceClaim from "../../models/insurance/insuranceClaims.model.js";
import UserRole from "../../models/users/userRole.model.js";
import PatientProfile from "../../models/userProfiles/patientProfile.model.js";
import Appointment from "../../models/appointments/appointments.model.js"
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import PatientInsurance from "../../models/insurance/patientIns.model.js";

export const createClaim = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { provider_id, appointment_id, patient_id, insurance_provider_id } = request.body;

        // Ensure the logged-in user is the provider
        if (userId.toString() !== provider_id.toString()) {
            return reply.code(403).send({ error: "Unauthorized" })
        }

        const patientInsurance = await PatientInsurance.findOne({
            patient_id: patient_id,
            insurance_provider_id: insurance_provider_id
        })

        if (!patientInsurance) {
            return reply.code(404).send({ error: "insurance provider does not match" })
        }

        // Verify appointment exists and is completed
        const appointment = await Appointment.findOne({
            _id: appointment_id,
            provider_id: userId,
            scheduler_id: patient_id,
            status: "completed"
        })

        if (!appointment) {
            return reply.code(404).send({ error: "Appointment not found" })
        }

        // Check if a claim already exists for this appointment
        const existingClaim = await InsuranceClaim.findOne({
            appointment_id: appointment_id,
            provider_id: provider_id,
            patient_id: patient_id
        });

        if (existingClaim) {
            return reply.code(409).send({ error: "Claim already exists for this appointment" });
        }

        // Create new claim
        const claim = new InsuranceClaim(request.body);
        await claim.save();
        return reply.code(201).send(claim);
    } catch (err) {
        return reply.code(400).send({ error: err.message });
    }
};

export const getPatientClaims = async (request, reply) => {
    try {
        const userId = request.user._id;

        // Find all claims for the given patient_id
        const claims = await InsuranceClaim.find({ patient_id: request.params.patient_id });
        
        // Check ownership: user must be either the patient or the provider for at least one claim
        const authorizedClaims = claims.filter(claim =>
            claim.patient_id.toString() === userId.toString() ||
            claim.provider_id.toString() === userId.toString()
        );

        if (authorizedClaims.length === 0) {
            return reply.code(403).send({ error: "Unauthorized" });
        }

        if (!claims || claims.length === 0) {
            return reply.code(404).send({ error: "No claims found" });
        }

        return reply.code(200).send(authorizedClaims);
    } catch (err) {
        return reply.code(400).send({ error: err.message });
    }
};

export const getClaimById = async (request, reply) => {
    try {
        const userId = request.user._id;

        // Find the claim by its ID
        const claim = await InsuranceClaim.findById(request.params.id);
        if (!claim) {
            return reply.code(404).send({ error: "Claim not found" });
        }

        // Allow only if the user is the patient or provider on the claim
        if (
            claim.patient_id.toString() !== userId.toString() &&
            claim.provider_id.toString() !== userId.toString()
        ) {
            return reply.code(403).send({ error: "Unauthorized" });
        }

        return reply.code(200).send(claim);
    } catch (err) {
        return reply.code(400).send({ error: err.message });
    }
};

export const updateClaimStatus = async (request, reply) => {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId })

        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" })
        }

        if (admin.admin_level !== "org_admin" && admin.admin_level !== "super_admin") {
            return reply.code(403).send({ error: "Unauthorized" })
        }

        if (!admin.permissions.includes("update_patient_insurance_claim")) {
            return reply.code(403).send({ error: "You are not authorized to create patient insurance record." })
        }

        const claim = await InsuranceClaim.findByIdAndUpdate(
            request.params.id,
            { ...request.body, updated_at: Date.now() },
            { new: true }
        );
        if (!claim) return reply.code(404).send({ error: "Claim not found" });
        return claim;
    } catch (err) {
        return reply.code(400).send({ error: err.message });
    }
};
