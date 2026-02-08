import OrganizationDepartment from "../../models/organizations/orgDepartment.model.js";
import Organization from "../../models/organizations/organization.model.js";

// {
//   "department_name": "Cardiology Unit",
//   "department_type": "cardiology",
//   "contact_phone": "+2348012345678",
//   "contact_email": "cardiology@hospital.org"
// }


// Create a new department
export const createDepartment = async (request, reply) => {
  try {
    const userId = request.user._id;
    // const organization_id = await Organization.findOne({ created_by: userId }).select("_id");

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
    const departments = await OrganizationDepartment.find()
      .populate("organization_id")
      .populate("head_of_department");
    reply.send(departments);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

// Get a department by ID
export const getDepartmentById = async (request, reply) => {
  try {
    const department = await OrganizationDepartment.findById(request.params.id)
      .populate("organization_id")
      .populate("head_of_department");

    if (!department) {
      return reply.code(404).send({ error: "Department not found" });
    }

    reply.send(department);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

// Update a department
export const updateDepartment = async (request, reply) => {
  try {
    const department = await OrganizationDepartment.findByIdAndUpdate(
      request.params.id,
      request.body,
      { new: true, runValidators: true }
    );

    if (!department) {
      return reply.code(404).send({ error: "Department not found" });
    }

    reply.send(department);
  } catch (error) {
    reply.code(400).send({ error: error.message });
  }
};

// Delete a department
export const deleteDepartment = async (request, reply) => {
  try {
    const department = await OrganizationDepartment.findByIdAndDelete(request.params.id);

    if (!department) {
      return reply.code(404).send({ error: "Department not found" });
    }

    reply.send({ message: "Department deleted successfully" });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};
