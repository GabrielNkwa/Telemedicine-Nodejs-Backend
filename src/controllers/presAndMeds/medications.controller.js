import Medication from "../../models/presAndMeds/medications.model.js";

// Create a new medication
export async function createMedication(request, reply) {
    try {
        const medication = new Medication({
            ...request.body,
            created_by: request.user._id
        });

        await medication.save();
        return reply.code(201).send(medication);
    } catch (err) {
        request.log.error(err, "Failed to create medication");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get all medications
export async function getMedications(request, reply) {
    try {
        return await Medication.find({ is_active: true });
    } catch (err) {
        request.log.error(err, "Failed to fetch medications");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get medication by ID
export async function getMedicationById(request, reply) {
    try {
        return await Medication.findOne({ medication_id: request.params.id });
    } catch (err) {
        request.log.error(err, "Failed to fetch medication");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update medication with ownership check
export async function updateMedication(request, reply) {
  try {
    const medication = await Medication.findOne({ medication_id: request.params.id });

    if (!medication) {
      return reply.code(404).send({ error: "Medication not found" });
    }

    // Ownership check
    if (medication.created_by.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ error: "You do not have permission to update this medication" });
    }

    Object.assign(medication, request.body);
    await medication.save();

    return reply.code(200).send(medication);
  } catch (err) {
    request.log.error(err, "Failed to update medication");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Delete medication with ownership check
export async function deleteMedication(request, reply) {
  try {
    const medication = await Medication.findOne({ medication_id: request.params.id });

    if (!medication) {
      return reply.code(404).send({ error: "Medication not found" });
    }

    // Ownership check
    if (medication.created_by.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ error: "You do not have permission to delete this medication" });
    }

    await medication.deleteOne();
    return reply.code(204).send();
  } catch (err) {
    request.log.error(err, "Failed to delete medication");
    return reply.code(500).send({ error: "Internal server error" });
  }
}
