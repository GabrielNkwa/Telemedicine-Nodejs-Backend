// {http://localhost:3000/api/organization/create
//   "organization_name": "Sunrise Health Clinic",
//   "organization_type": "clinic",
//   "registration_number": "REG-CLINIC-001",
//   "tax_id": "TAX-123456",
//   "email": "info@sunriseclinic.com",
//   "phone_number": "+2348012345678",
//   "website_url": "https://www.sunriseclinic.com",
//   "logo_url": {
//     "url": "https://cdn.example.com/logos/sunrise.png",
//     "publicId": "logo_sunrise_001"
//   },
//   "description": "A modern clinic providing primary healthcare services.",
//   "location_address": "12 Market Road",
//   "location_city": "Umuahia",
//   "location_state": "Abia",
//   "location_country": "Nigeria",
//   "postal_code": "440001",
//   "coordinates_lat": 5.532003,
//   "coordinates_lng": 7.486002,
//   "operating_hours": [
//     "Mon-Fri: 08:00-18:00",
//     "Sat: 09:00-14:00"
//   ],
// }


// controllers/organization.controller.js
import Organization from "../../models/organizations/organization.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js"


export const createOrganization = async (req, reply) => {
  try {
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
      // subscription_tier_id,
      // subscription_status,
      // created_by,
    } = req.body;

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
      // !subscription_tier_id && "subscription_tier_id",
      // !subscription_status && "subscription_status",
      // !created_by && "created_by",
      !req.file && "logo_url"
    ].filter(Boolean);

    if (missingFields.length > 0) {
      return reply.code(400).send({
        success: false,
        message: "All required fields must be provided",
        missingFields,
      });
    }

    // upload logo to Cloudinary
    const { url, publicId } = await uploadToCloudinary(req.file.path);

    // create organization
    const org = new Organization({
      ...req.body,
      logo_url: { url, publicId },
    });

    const savedOrg = await org.save();
    reply.code(201).send({ success: true, data: savedOrg });
  } catch (err) {
    reply.code(500).send({ success: false, error: err.message });
  }
};


export const getOrganizations = async (req, reply) => {
  try {
    const orgs = await Organization.find();
    reply.send(orgs);
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};

export const getOrganizationById = async (req, reply) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) return reply.code(404).send({ error: "Organization not found" });
    reply.send(org);
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};

export const updateOrganization = async (req, reply) => {
  try {
    const org = await Organization.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!org) return reply.code(404).send({ error: "Organization not found" });
    reply.send(org);
  } catch (err) {
    reply.code(400).send({ error: err.message });
  }
};

export const deleteOrganization = async (req, reply) => {
  try {
    const org = await Organization.findByIdAndDelete(req.params.id);
    if (!org) return reply.code(404).send({ error: "Organization not found" });
    reply.send({ message: "Organization deleted successfully" });
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};
