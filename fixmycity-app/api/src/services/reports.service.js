import { ReportModel } from "../models/report.model.js";

export const ReportsService = {
  list: () => ReportModel.findAll(),
  getById: (id) => ReportModel.findById(id),
  create: (data) => ReportModel.create(data),
  changeStatus: (id, status) => ReportModel.updateStatus(id, status),
};
