import OrganizationDepartment from "../../models/organizations/orgDepartment.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";

const frontendFields = {
  "_id":"698908d2bf964b0510fa20a3",
  "organization_id":"6987bdc870cc8b3c3b582999",
  "department_name":"Cardiology Unit",
  "department_type":"cardiology",
  "head_of_department":"697b00f47c197b60eeb60b4a",
  "contact_phone":"+2348012345678",
  "contact_email":"cardiology@hospital.org",
  "department_id":"bb09128a-cb84-4207-af0d-e913b29250a4",
  "created_at":"2026-02-08T22:06:10.785Z",
  "updated_at":"2026-02-08T22:06:10.804Z",
  "__v":0
}

// Create a new department
export const createDepartment = async (request, reply) => {
  try {
    const userId = request.user._id;
    const organization_id = request.organization_id;

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: organization_id,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("create_org_department")) {
            return reply.code(403).send({ error: "You are not authorized to create org department." });
        }
    }

    const departmentData = { 
      ...request.body,
      organization_id: request.organization_id, 
      head_of_department: userId 
    };

    const department = new OrganizationDepartment(departmentData);
    await department.save();
    reply.code(201).send(department);
  } catch (error) {
    reply.code(400).send({ error: error.message });
  }
};

// Get all departments
export const getDepartments = async (request, reply) => {
  try {
    const userId = request.user._id; 
    const organization_id = request.organization_id || request.params.organization_id;

    if (!organization_id) {
      return reply.code(400).send({ error: "Missing required field: organization_id" })
    }

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: organization_id,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("view_org_departments")) {
            return reply.code(403).send({ error: "You are not authorized to view org depertments" });
        }
    }

    const departments = await OrganizationDepartment.find({organization_id: organization_id});
    return departments;
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

// Get a department by ID
export const getDepartmentById = async (request, reply) => {
  try {
    const organization_id = request.organization_id || request.params.organization_id;
    const userId = request.user._id;
    const {id} = request.params;

    if (!organization_id) {
      return reply.code(400).send({ error: "Missing required field: organization_id" })
    }

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: organization_id,
      user_id: userId,
      status: "active", 
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("view_org_departments")) {
            return reply.code(403).send({ error: "You are not authorized to view org depertments" });
        }
    }

    // First verify the department belongs to the user's organization
    const department = await OrganizationDepartment.findOne({ _id: id, organization_id: organization_id });

    if (!department) {
      return reply.code(404).send({ error: "Department not found" });
    }

    return department;
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

// Update a department
export const updateDepartment = async (request, reply) => {
  try {
    
    // First verify the department belongs to the user's organization
    const {id} = request.params;
    const userId = request.user._id;
    const organization_id = request.organization_id || request.params.organization_id;

    if (!id) {
      return reply.code(400).send({ error: "Missing required field: department id" })
    }

    if (!organization_id) {
      return reply.code(400).send({ error: "Missing required field: organization_id" })
    }

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id,
      user_id: userId,
      status: "active", 
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("update_org_departments")) {
            return reply.code(403).send({ error: "You are not authorized to update org depertments" });
        }
    }

    const allowedUpdates = ["department_name", "department_type", "head_of_department", "contact_phone", "contact_email"];
    const updateData = {};
    for (const field of allowedUpdates) {
      if (request.body[field] !== undefined) {
        updateData[field] = request.body[field];
      }
    }

    const updatedDepartment = await OrganizationDepartment.findOneAndUpdate(
      { _id: id, organization_id },
      { $set: { ...updateData, updated_at: Date.now() } },
      { new: true, runValidators: true }
    );

    if (!updatedDepartment) {
      return reply.code(404).send({ error: "Department not found or unauthorized" });
    }
    
    reply.code(200).send(updatedDepartment);
  } catch (error) {
    reply.code(400).send({ error: error.message });
  }
};

// Delete a department
export const deleteDepartment = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { id } = request.params;

    if (!id) {
      return reply.code(400).send({ error: "Missing required field: department id" })
    }

    const org_owner = await Organization.findOne({ 
      _id: request.organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: request.organization_id,
      user_id: userId,
      status: "active", 
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("delete_org_departments")) {
            return reply.code(403).send({ error: "You are not authorized to delete org deparments" });
        }
    }
    
    const deletedDepartment = await OrganizationDepartment.findOneAndDelete({
      _id: id,
      organization_id: request.organization_id,
    });

    if (!deletedDepartment) {
      return reply.code(404).send({ error: "Department not found or unauthorized" });
    }

    reply.code(200).send({ 
      message: "Department deleted successfully" ,
      deletedDepartment
    });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};
