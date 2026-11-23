
/* global jest, afterEach */

const Report = require('../../src/models/Report');
const { loadReport, changeStatus } = require('../../src/services/reports');
const { ROLES, STATUS } = require('../../src/domain/rules');

const reportId = '507f1f77bcf86cd799439011';
const admin = {
  _id: '507f1f77bcf86cd799439012',
  role: ROLES.ADMIN
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Consulta segura de reportes (RNF-04)', () => {
  test('rechaza identificadores inválidos', async () => {
    const find = jest.spyOn(Report, 'findById');

    await expect(
      loadReport('id-invalido', admin)
    ).rejects.toBeInstanceOf(Error);

    expect(find).not.toHaveBeenCalled();
  });

  test('rechaza reportes inexistentes', async () => {
    jest.spyOn(Report, 'findById').mockResolvedValue(null);

    await expect(
      loadReport(reportId, admin)
    ).rejects.toThrow('Reporte no encontrado.');
  });

  test('permite que el administrador consulte un reporte', async () => {
    const report = {
      _id: reportId,
      status: STATUS.PENDING
    };

    jest.spyOn(Report, 'findById').mockResolvedValue(report);

    const result = await loadReport(reportId, admin);

    expect(result).toBe(report);
  });
});

describe('Transiciones de estado (RF-06, RF-07, RF-11)', () => {
  test('actualiza el estado y registra una nota vacía por defecto', () => {
    const report = {
      status: STATUS.PENDING,
      statusHistory: []
    };

    changeStatus(report, STATUS.ASSIGNED, admin);

    expect(report.status).toBe(STATUS.ASSIGNED);
    expect(report.statusHistory).toHaveLength(1);
    expect(report.statusHistory[0]).toMatchObject({
      from: STATUS.PENDING,
      to: STATUS.ASSIGNED,
      actor: admin._id,
      note: ''
    });
  });

  test('rechaza transiciones de estado no permitidas', () => {
    const report = {
      status: STATUS.PENDING,
      statusHistory: []
    };

    expect(() => {
      changeStatus(report, STATUS.CLOSED, admin);
    }).toThrow('Transición de estado no permitida.');

    expect(report.status).toBe(STATUS.PENDING);
    expect(report.statusHistory).toHaveLength(0);
  });
});
