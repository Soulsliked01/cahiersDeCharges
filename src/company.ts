import type { Company, CompanyInput } from "./types";

export function createCompany(data: CompanyInput, id: number = Date.now()): Company {
  return {
    id,
    name: data.name,
    keyword: data.keyword,
    phone: data.phone,
    emergencyPhone: "",
    address: data.address,
    email: data.email,
    contacted: false,
    refused: false,
    refusalReason: "",
    accepted: false,
    meetingMode: "",
    subject: "",
    conventionDate: "",
    startDate: "",
    duringWorkHours: "",
    supervisorFirstName: "",
    supervisorLastName: "",
    supervisorEmail: "",
    supervisorPhone: "",
    dropped: false
  };
}