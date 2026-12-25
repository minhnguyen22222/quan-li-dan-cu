import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateHouseholdCode,
  generateResidentCode,
  generateChangeCode,
  generateTransactionCode,
  calculateAge,
  calculateDemographicStats,
  calculateFinanceSummary,
  validateHouseholdInput,
  validateResidentInput,
  generateCsvContent,
  verifyLeaderCredentials,
  verifyCitizenCredentials
} from './logic.ts';
import type { Household, Resident, DemographicChange, Transaction } from '../types.ts';

test('generateHouseholdCode handles empty and sequential codes correctly', () => {
  assert.equal(generateHouseholdCode([]), 'HG-001');
  assert.equal(generateHouseholdCode([{ code: 'HG-001' }, { code: 'HG-005' }]), 'HG-006');
  assert.equal(generateHouseholdCode([{ code: 'HG-010' }, { code: 'INVALID' }]), 'HG-011');
});

test('generateResidentCode handles sequential codes correctly', () => {
  assert.equal(generateResidentCode([]), 'NK-001');
  assert.equal(generateResidentCode([{ code: 'NK-001' }, { code: 'NK-042' }]), 'NK-043');
});

test('generateChangeCode and generateTransactionCode handle sequences', () => {
  assert.equal(generateChangeCode([]), 'BD-001');
  assert.equal(generateChangeCode([{ code: 'BD-003' }]), 'BD-004');

  assert.equal(generateTransactionCode([]), 'TC-001');
  assert.equal(generateTransactionCode([{ code: 'TC-009' }]), 'TC-010');
});

test('calculateAge calculates accurate age with boundary dates', () => {
  // Using fixed reference date 2026-10-19
  const ref = '2026-10-19';
  assert.equal(calculateAge('2000-10-19', ref), 26);
  assert.equal(calculateAge('2000-10-20', ref), 25); // birthday tomorrow
  assert.equal(calculateAge('2000-01-01', ref), 26);
  assert.equal(calculateAge('2020-05-15', ref), 6);
  assert.equal(calculateAge('', ref), 0);
});

test('calculateDemographicStats aggregates gender, status, and age groups accurately', () => {
  const households: Household[] = [
    {
      id: 'h1',
      code: 'HG-001',
      hostName: 'Nguyễn Văn An',
      address: 'Số 12 Ngõ 1',
      area: 'Xóm 1',
      createdAt: '2026-01-01'
    },
    {
      id: 'h2',
      code: 'HG-002',
      hostName: 'Trần Thị Bình',
      address: 'Số 14 Ngõ 1',
      area: 'Xóm 1',
      createdAt: '2026-01-01',
      isArchived: true
    }
  ];

  const residents: Resident[] = [
    {
      id: 'r1',
      code: 'NK-001',
      fullName: 'Nguyễn Văn An',
      birthDate: '1980-05-10', // ~46 yo (working age)
      gender: 'NAM',
      householdId: 'h1',
      relationshipToHost: 'CHU_HO',
      status: 'THUONG_TRU',
      createdAt: '2026-01-01'
    },
    {
      id: 'r2',
      code: 'NK-002',
      fullName: 'Lê Thị Hoa',
      birthDate: '1982-08-20', // ~44 yo (working age)
      gender: 'NU',
      householdId: 'h1',
      relationshipToHost: 'VO',
      status: 'THUONG_TRU',
      createdAt: '2026-01-01'
    },
    {
      id: 'r3',
      code: 'NK-003',
      fullName: 'Nguyễn Văn Minh',
      birthDate: '2015-02-14', // ~11 yo (under 18)
      gender: 'NAM',
      householdId: 'h1',
      relationshipToHost: 'CON',
      status: 'THUONG_TRU',
      createdAt: '2026-01-01'
    },
    {
      id: 'r4',
      code: 'NK-004',
      fullName: 'Trần Thị Bình',
      birthDate: '1950-01-01', // ~76 yo (elderly)
      gender: 'NU',
      householdId: 'h2',
      relationshipToHost: 'CHU_HO',
      status: 'TAM_TRU',
      createdAt: '2026-01-01'
    },
    {
      id: 'r5',
      code: 'NK-005',
      fullName: 'Khách Tạm Thời',
      birthDate: '1995-03-10',
      gender: 'KHAC',
      householdId: 'h1',
      relationshipToHost: 'KHAC',
      status: 'TAM_VANG',
      createdAt: '2026-01-01'
    }
  ];

  const changes: DemographicChange[] = [
    {
      id: 'c1',
      code: 'BD-001',
      residentId: 'r4',
      residentName: 'Trần Thị Bình',
      residentCode: 'NK-004',
      type: 'TAM_TRU',
      date: '2026-02-01',
      reason: 'Đến ở cùng con',
      approvedBy: 'Trưởng xóm',
      status: 'DA_DUYET',
      createdAt: '2026-02-01'
    }
  ];

  const stats = calculateDemographicStats(residents, households, changes);

  assert.equal(stats.totalHouseholds, 2);
  assert.equal(stats.activeHouseholds, 1);
  assert.equal(stats.archivedHouseholds, 1);
  assert.equal(stats.totalResidents, 5);
  assert.equal(stats.maleCount, 2);
  assert.equal(stats.femaleCount, 2);
  assert.equal(stats.otherGenderCount, 1);
  assert.equal(stats.permanentCount, 3);
  assert.equal(stats.temporaryStayCount, 1);
  assert.equal(stats.temporaryAbsenceCount, 1);
  assert.equal(stats.under18Count, 1);
  assert.equal(stats.workingAgeCount, 3);
  assert.equal(stats.elderlyCount, 1);
  assert.equal(stats.totalMovements, 1);
});

test('calculateFinanceSummary computes income, expense, and net balance', () => {
  const transactions: Transaction[] = [
    {
      id: 't1',
      code: 'TC-001',
      type: 'THU',
      category: 'Quỹ an ninh',
      amount: 1500000,
      date: '2026-03-01',
      payerOrReceiver: 'Cả xóm',
      description: 'Thu quý 1',
      recorder: 'Thủ quỹ',
      createdAt: '2026-03-01'
    },
    {
      id: 't2',
      code: 'TC-002',
      type: 'CHI',
      category: 'Sửa bóng đèn đường',
      amount: 350000,
      date: '2026-03-05',
      payerOrReceiver: 'Thợ điện',
      description: 'Thay 3 bóng đèn LED ngõ 2',
      recorder: 'Thủ quỹ',
      createdAt: '2026-03-05'
    },
    {
      id: 't3',
      code: 'TC-003',
      type: 'THU',
      category: 'Quỹ khuyến học',
      amount: 500000,
      date: '2026-03-10',
      payerOrReceiver: 'Hộ ông An ủng hộ',
      description: 'Ủng hộ quỹ',
      recorder: 'Thủ quỹ',
      createdAt: '2026-03-10'
    }
  ];

  const summary = calculateFinanceSummary(transactions);
  assert.equal(summary.totalIncome, 2000000);
  assert.equal(summary.totalExpense, 350000);
  assert.equal(summary.balance, 1650000);
  assert.equal(summary.incomeCount, 2);
  assert.equal(summary.expenseCount, 1);
});

test('validateHouseholdInput checks required fields and phone format', () => {
  const invalid = validateHouseholdInput({
    hostName: '',
    address: '',
    area: '',
    hostPhone: '123'
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.hostName);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.area);
  assert.ok(invalid.errors.hostPhone);

  const valid = validateHouseholdInput({
    hostName: 'Nguyễn Văn An',
    address: 'Số 15 Ngõ 3',
    area: 'Xóm 2',
    hostPhone: '0987654321'
  });
  assert.equal(valid.isValid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('validateResidentInput checks name, birthdate, and CCCD formatting', () => {
  const invalid = validateResidentInput({
    fullName: '',
    birthDate: '',
    householdId: '',
    citizenId: '12345' // invalid length
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.birthDate);
  assert.ok(invalid.errors.householdId);
  assert.ok(invalid.errors.citizenId);

  const valid = validateResidentInput({
    fullName: 'Trần Văn Bình',
    birthDate: '1990-04-12',
    householdId: 'h1',
    citizenId: '001090123456',
    phone: '0912345678'
  });
  assert.equal(valid.isValid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('generateCsvContent outputs valid UTF-8 BOM CSV with proper quoting', () => {
  const headers = ['Mã hộ', 'Chủ hộ', 'Địa chỉ', 'Ghi chú'];
  const rows = [
    ['HG-001', 'Nguyễn Văn An', 'Số 12, Ngõ 1', 'Đã đóng quỹ "An ninh"'],
    ['HG-002', 'Trần Thị Bình', 'Số 14 Ngõ 1', 'Hộ đơn thân']
  ];

  const csv = generateCsvContent(headers, rows);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Số 12, Ngõ 1"'));
  assert.ok(csv.includes('""An ninh""'));
});

test('verifyLeaderCredentials enforces real leader phone and PIN', () => {
  const config = { leaderPhone: '0988123456', leaderPin: '1234' };

  // Wrong phone number -> fails
  const resWrongPhone = verifyLeaderCredentials('0912345678', '1234', config);
  assert.equal(resWrongPhone.success, false);
  assert.ok(resWrongPhone.error?.includes('không đúng với số thực tế'));

  // Wrong PIN -> fails
  const resWrongPin = verifyLeaderCredentials('0988123456', '9999', config);
  assert.equal(resWrongPin.success, false);
  assert.ok(resWrongPin.error?.includes('Mã PIN xác thực'));

  // Correct phone and PIN -> succeeds
  const resValid = verifyLeaderCredentials('0988 123 456', '1234', config);
  assert.equal(resValid.success, true);
  assert.equal(resValid.error, undefined);

  // +84 format -> succeeds
  const resValidIntl = verifyLeaderCredentials('+84 988 123 456', '1234', config);
  assert.equal(resValidIntl.success, true);
});

test('verifyCitizenCredentials verifies citizen login issued by chief', () => {
  const accounts = [
    {
      username: 'hodan_hg001',
      password: 'secretPassword123',
      phone: '0988123456',
      hostCitizenId: '001072001123',
      status: 'HOAT_DONG',
      hostName: 'Nguyễn Văn Hùng',
      householdCode: 'HG-001'
    },
    {
      username: 'hodan_locked',
      password: 'pass',
      phone: '0912000000',
      status: 'KHOA',
      hostName: 'Trần Văn Khóa',
      householdCode: 'HG-009'
    }
  ];

  // Unknown username
  const resUnknown = verifyCitizenCredentials('unknown_user', 'pass', accounts);
  assert.equal(resUnknown.success, false);
  assert.equal(
    resUnknown.error,
    'Tài khoản chưa được Trưởng xóm đăng ký cấp quyền. Vui lòng liên hệ Trưởng xóm để được cấp tài khoản.'
  );

  // Wrong password
  const resWrongPass = verifyCitizenCredentials('hodan_hg001', 'wrongpass', accounts);
  assert.equal(resWrongPass.success, false);
  assert.ok(resWrongPass.error?.includes('Mật khẩu không chính xác'));

  // Locked account
  const resLocked = verifyCitizenCredentials('hodan_locked', 'pass', accounts);
  assert.equal(resLocked.success, false);
  assert.ok(resLocked.error?.includes('đang bị khóa bởi Trưởng xóm'));

  // Valid username & password
  const resValid = verifyCitizenCredentials('hodan_hg001', 'secretPassword123', accounts);
  assert.equal(resValid.success, true);
  assert.equal(resValid.account?.householdCode, 'HG-001');

  // Valid login using phone number
  const resByPhone = verifyCitizenCredentials('0988 123 456', 'secretPassword123', accounts);
  assert.equal(resByPhone.success, true);

  // Valid login using household host CCCD
  const resByCitizenId = verifyCitizenCredentials('001072001123', 'secretPassword123', accounts);
  assert.equal(resByCitizenId.success, true);
  assert.equal(resByCitizenId.account?.householdCode, 'HG-001');
});


