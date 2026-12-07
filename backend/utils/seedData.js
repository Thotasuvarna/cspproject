const dotenv = require('dotenv');
dotenv.config();

const Admin = require('../models/Admin');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Timetable = require('../models/Timetable');
const MaintenanceRecord = require('../models/MaintenanceRecord');
const Breakdown = require('../models/Breakdown');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const { connectDB, disconnectDB } = require('../config/db');

const daysOffset = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date;
};

const seedDatabase = async ({ force = false } = {}) => {
  const existingBusCount = await Bus.countDocuments();
  const existingAdminCount = await Admin.countDocuments();

  if (!force && existingBusCount > 0 && existingAdminCount > 0) {
    return { seeded: false, message: 'Database already contains data.' };
  }

  if (force) {
    await Promise.all([
      Admin.deleteMany({}),
      Bus.deleteMany({}),
      Route.deleteMany({}),
      Timetable.deleteMany({}),
      MaintenanceRecord.deleteMany({}),
      Breakdown.deleteMany({}),
      Complaint.deleteMany({}),
      Feedback.deleteMany({}),
    ]);
  }

  // 1. Seed Admins (Demo Staff Accounts)
  const defaultPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const admins = await Admin.create([
    {
      username: process.env.SEED_ADMIN_USERNAME || 'depot_admin',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@apsrtc-polepalli.demo',
      password: defaultPassword,
      fullName: 'K. Venkata Rao (Demo Depot Manager)',
      role: 'super_admin',
      depotName: 'Polepalli Rural Sub-Depot (APSRTC)',
      phone: '+91 98480 00001',
      isActive: true,
    },
    {
      username: 'maint_officer',
      email: 'maintenance@apsrtc-polepalli.demo',
      password: defaultPassword,
      fullName: 'S. Srinivasulu (Demo Maintenance Officer)',
      role: 'maintenance_officer',
      depotName: 'Polepalli Rural Sub-Depot (APSRTC)',
      phone: '+91 98480 00002',
      isActive: true,
    },
  ]);

  // 2. Seed 5 Sample Routes involving Polepalli Village
  const routes = await Route.insertMany([
    {
      routeId: 'RT-PLP-01',
      startingLocation: 'Polepalli',
      destination: 'Guntur',
      intermediateStops: ['Polepalli Cross', 'Tadikonda', 'Lam', 'Nallapadu'],
      distance: 34,
      departureTime: '06:00 AM',
      arrivalTime: '07:10 AM',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isDemoData: true,
    },
    {
      routeId: 'RT-PLP-02',
      startingLocation: 'Polepalli',
      destination: 'Vijayawada',
      intermediateStops: ['Polepalli', 'Tadikonda', 'Mangalagiri', 'Benz Circle'],
      distance: 52,
      departureTime: '07:15 AM',
      arrivalTime: '08:50 AM',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isDemoData: true,
    },
    {
      routeId: 'RT-PLP-03',
      startingLocation: 'Polepalli',
      destination: 'Sattenapalli',
      intermediateStops: ['Polepalli', 'Medikonduru', 'Perecherla', 'Phirangipuram'],
      distance: 28,
      departureTime: '08:30 AM',
      arrivalTime: '09:30 AM',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isDemoData: true,
    },
    {
      routeId: 'RT-PLP-04',
      startingLocation: 'Polepalli',
      destination: 'Narasaraopet',
      intermediateStops: ['Polepalli', 'Phirangipuram', 'Chilakaluripet Cross', 'Jonnalagadda'],
      distance: 46,
      departureTime: '10:00 AM',
      arrivalTime: '11:25 AM',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      isActive: true,
      isDemoData: true,
    },
    {
      routeId: 'RT-PLP-05',
      startingLocation: 'Polepalli',
      destination: 'Tenali',
      intermediateStops: ['Polepalli', 'Guntur Bus Stand', 'Narakoduru', 'Angalakuduru'],
      distance: 58,
      departureTime: '02:00 PM',
      arrivalTime: '03:45 PM',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      isDemoData: true,
    },
  ]);

  // 3. Seed 10 Sample Buses
  const buses = await Bus.insertMany([
    {
      busNumber: 'AP-07-Z-0412',
      registrationNumber: 'AP07Z0412',
      busType: 'Palle Velugu',
      route: routes[0]._id,
      driverName: 'R. Subba Rao',
      conductorName: 'M. Koteswara Rao',
      registrationDate: new Date('2021-03-15'),
      currentStatus: 'Active',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0418',
      registrationNumber: 'AP07Z0418',
      busType: 'Express',
      route: routes[1]._id,
      driverName: 'N. Ramanaiah',
      conductorName: 'P. Satyanarayana',
      registrationDate: new Date('2022-06-20'),
      currentStatus: 'Active',
      seatingCapacity: 52,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0425',
      registrationNumber: 'AP07Z0425',
      busType: 'Palle Velugu',
      route: routes[2]._id,
      driverName: 'B. Anjaneyulu',
      conductorName: 'T. Venkateswarlu',
      registrationDate: new Date('2020-11-10'),
      currentStatus: 'Active',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0431',
      registrationNumber: 'AP07Z0431',
      busType: 'Palle Velugu',
      route: routes[3]._id,
      driverName: 'K. Sambasiva Rao',
      conductorName: 'G. Srinivasa Rao',
      registrationDate: new Date('2019-08-05'),
      currentStatus: 'Under Maintenance',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0439',
      registrationNumber: 'AP07Z0439',
      busType: 'Ultra Deluxe',
      route: routes[4]._id,
      driverName: 'V. Prasad',
      conductorName: 'D. Narasimha Rao',
      registrationDate: new Date('2023-01-12'),
      currentStatus: 'Active',
      seatingCapacity: 44,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0444',
      registrationNumber: 'AP07Z0444',
      busType: 'Palle Velugu',
      route: routes[0]._id,
      driverName: 'S. Mastan Vali',
      conductorName: 'A. Hanumantha Rao',
      registrationDate: new Date('2020-02-18'),
      currentStatus: 'Breakdown',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0450',
      registrationNumber: 'AP07Z0450',
      busType: 'Express',
      route: routes[1]._id,
      driverName: 'J. Lakshmaiah',
      conductorName: 'C. Mallikarjuna',
      registrationDate: new Date('2022-09-25'),
      currentStatus: 'Active',
      seatingCapacity: 52,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0456',
      registrationNumber: 'AP07Z0456',
      busType: 'Palle Velugu',
      route: routes[2]._id,
      driverName: 'E. Nagendra Babu',
      conductorName: 'R. Krishnamurthy',
      registrationDate: new Date('2021-07-19'),
      currentStatus: 'Active',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0463',
      registrationNumber: 'AP07Z0463',
      busType: 'Metro Express',
      route: routes[4]._id,
      driverName: 'Y. Prabhakar',
      conductorName: 'B. Sivaiah',
      registrationDate: new Date('2023-05-04'),
      currentStatus: 'Under Maintenance',
      seatingCapacity: 50,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
    {
      busNumber: 'AP-07-Z-0471',
      registrationNumber: 'AP07Z0471',
      busType: 'Palle Velugu',
      route: routes[3]._id,
      driverName: 'M. Veeraiah',
      conductorName: 'K. Ramesh',
      registrationDate: new Date('2018-12-01'),
      currentStatus: 'Inactive',
      seatingCapacity: 48,
      depotName: 'Polepalli Sub-Depot',
      isDemoData: true,
    },
  ]);

  // Link primary assigned bus to each route
  await Promise.all([
    Route.findByIdAndUpdate(routes[0]._id, { assignedBus: buses[0]._id }),
    Route.findByIdAndUpdate(routes[1]._id, { assignedBus: buses[1]._id }),
    Route.findByIdAndUpdate(routes[2]._id, { assignedBus: buses[2]._id }),
    Route.findByIdAndUpdate(routes[3]._id, { assignedBus: buses[3]._id }),
    Route.findByIdAndUpdate(routes[4]._id, { assignedBus: buses[4]._id }),
  ]);

  // 4. Seed 10 Timetable Entries
  await Timetable.insertMany([
    {
      bus: buses[0]._id,
      busNumber: buses[0].busNumber,
      route: routes[0]._id,
      startingPoint: 'Polepalli',
      destination: 'Guntur',
      departureTime: '06:00 AM',
      arrivalTime: '07:10 AM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Morning student & commuter special',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[1]._id,
      busNumber: buses[1].busNumber,
      route: routes[1]._id,
      startingPoint: 'Polepalli',
      destination: 'Vijayawada',
      departureTime: '07:15 AM',
      arrivalTime: '08:50 AM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Via Tadikonda & Mangalagiri',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[2]._id,
      busNumber: buses[2].busNumber,
      route: routes[2]._id,
      startingPoint: 'Polepalli',
      destination: 'Sattenapalli',
      departureTime: '08:30 AM',
      arrivalTime: '09:30 AM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Regular morning Palle Velugu',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[3]._id,
      busNumber: buses[3].busNumber,
      route: routes[3]._id,
      startingPoint: 'Polepalli',
      destination: 'Narasaraopet',
      departureTime: '10:00 AM',
      arrivalTime: '11:25 AM',
      serviceStatus: 'Delayed',
      operatingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      remarks: 'Delayed by 20 mins due to scheduled brake inspection',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[4]._id,
      busNumber: buses[4].busNumber,
      route: routes[4]._id,
      startingPoint: 'Polepalli',
      destination: 'Tenali',
      departureTime: '02:00 PM',
      arrivalTime: '03:45 PM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Afternoon Express connecting Guntur & Tenali',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[5]._id,
      busNumber: buses[5].busNumber,
      route: routes[0]._id,
      startingPoint: 'Polepalli',
      destination: 'Guntur',
      departureTime: '11:30 AM',
      arrivalTime: '12:40 PM',
      serviceStatus: 'Cancelled',
      operatingDays: ['Daily'],
      remarks: 'Temporarily cancelled due to breakdown near Tadikonda',
      isAvailable: false,
      isDemoData: true,
    },
    {
      bus: buses[6]._id,
      busNumber: buses[6].busNumber,
      route: routes[1]._id,
      startingPoint: 'Vijayawada',
      destination: 'Polepalli',
      departureTime: '04:30 PM',
      arrivalTime: '06:05 PM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Evening return trip to Polepalli',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[7]._id,
      busNumber: buses[7].busNumber,
      route: routes[2]._id,
      startingPoint: 'Sattenapalli',
      destination: 'Polepalli',
      departureTime: '05:15 PM',
      arrivalTime: '06:15 PM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Evening market return bus',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[0]._id,
      busNumber: buses[0].busNumber,
      route: routes[0]._id,
      startingPoint: 'Guntur',
      destination: 'Polepalli',
      departureTime: '06:30 PM',
      arrivalTime: '07:40 PM',
      serviceStatus: 'Delayed',
      operatingDays: ['Daily'],
      remarks: '15 mins delay expected due to city traffic',
      isAvailable: true,
      isDemoData: true,
    },
    {
      bus: buses[8]._id,
      busNumber: buses[8].busNumber,
      route: routes[4]._id,
      startingPoint: 'Tenali',
      destination: 'Polepalli',
      departureTime: '07:00 PM',
      arrivalTime: '08:45 PM',
      serviceStatus: 'On Time',
      operatingDays: ['Daily'],
      remarks: 'Last evening connection to Polepalli',
      isAvailable: true,
      isDemoData: true,
    },
  ]);

  // 5. Seed 5 Maintenance Records (including overdue & upcoming alerts)
  await MaintenanceRecord.insertMany([
    {
      bus: buses[0]._id,
      busNumber: buses[0].busNumber,
      maintenanceType: 'Periodic Servicing',
      inspectionDate: daysOffset(-25),
      serviceDescription: 'Engine oil change, air filter replacement, and coolant top-up',
      partsReplaced: 'Oil Filter, Air Filter, 15W40 Engine Oil',
      maintenanceCost: 6850,
      technicianName: 'R. Koteswara Rao',
      nextServiceDate: daysOffset(5), // Upcoming within 7 days!
      maintenanceStatus: 'Completed',
      isDemoData: true,
    },
    {
      bus: buses[3]._id,
      busNumber: buses[3].busNumber,
      maintenanceType: 'Brake & Tyre Service',
      inspectionDate: daysOffset(-2),
      serviceDescription: 'Rear brake drum overhaul and front left tyre alignment',
      partsReplaced: 'Brake Liners (Set of 2), Wheel Bearings',
      maintenanceCost: 11400,
      technicianName: 'M. Nagoor Babu',
      nextServiceDate: daysOffset(30),
      maintenanceStatus: 'In Progress',
      isDemoData: true,
    },
    {
      bus: buses[2]._id,
      busNumber: buses[2].busNumber,
      maintenanceType: 'Routine Inspection',
      inspectionDate: daysOffset(-40),
      serviceDescription: '40,000 km safety check, clutch plate inspection and horn repair',
      partsReplaced: 'Clutch Release Bearing, Wiring Fuse Kit',
      maintenanceCost: 4200,
      technicianName: 'R. Koteswara Rao',
      nextServiceDate: daysOffset(-3), // Overdue!
      maintenanceStatus: 'Overdue',
      isDemoData: true,
    },
    {
      bus: buses[8]._id,
      busNumber: buses[8].busNumber,
      maintenanceType: 'Engine Repair',
      inspectionDate: daysOffset(-1),
      serviceDescription: 'Fuel injector cleaning and radiator hose leak repair',
      partsReplaced: 'Upper Radiator Hose, Injector Seal Kit',
      maintenanceCost: 9500,
      technicianName: 'P. Venkatesh',
      nextServiceDate: daysOffset(45),
      maintenanceStatus: 'In Progress',
      isDemoData: true,
    },
    {
      bus: buses[1]._id,
      busNumber: buses[1].busNumber,
      maintenanceType: 'Electrical Repair',
      inspectionDate: daysOffset(-15),
      serviceDescription: 'Alternator belt replacement and LED destination board servicing',
      partsReplaced: 'V-Belt, 24V Voltage Regulator',
      maintenanceCost: 3900,
      technicianName: 'M. Nagoor Babu',
      nextServiceDate: daysOffset(4), // Upcoming within 7 days!
      maintenanceStatus: 'Completed',
      isDemoData: true,
    },
  ]);

  // 6. Seed 3 Breakdown Records
  await Breakdown.insertMany([
    {
      bus: buses[5]._id,
      busNumber: buses[5].busNumber,
      route: routes[0]._id,
      breakdownLocation: 'Near Tadikonda Cross Road (Polepalli - Guntur Route)',
      breakdownDate: daysOffset(0),
      problemDescription: 'Radiator overheating and coolant pipe burst mid-trip.',
      repairStatus: 'Repairing',
      repairCompletionDetails: 'Mobile mechanic unit dispatched from Polepalli sub-depot; replacement pipe fitting underway.',
      assignedTechnician: 'P. Venkatesh',
      isDemoData: true,
    },
    {
      bus: buses[3]._id,
      busNumber: buses[3].busNumber,
      route: routes[3]._id,
      breakdownLocation: 'Phirangipuram Bus Shelter',
      breakdownDate: daysOffset(-4),
      problemDescription: 'Air pressure drop in rear brake booster line.',
      repairStatus: 'Reported',
      repairCompletionDetails: 'Bus towed to depot bay 2 for full brake booster assembly check.',
      assignedTechnician: 'M. Nagoor Babu',
      isDemoData: true,
    },
    {
      bus: buses[7]._id,
      busNumber: buses[7].busNumber,
      route: routes[2]._id,
      breakdownLocation: 'Medikonduru Junction',
      breakdownDate: daysOffset(-12),
      problemDescription: 'Alternator failure causing battery discharge.',
      repairStatus: 'Repaired',
      repairCompletionDetails: 'Replaced faulty alternator brush assembly and tested battery charging at 27.8V.',
      repairedAt: daysOffset(-11),
      assignedTechnician: 'R. Koteswara Rao',
      isDemoData: true,
    },
  ]);

  // 7. Seed 5 Passenger Complaints
  await Complaint.insertMany([
    {
      complaintId: 'CMP-2026-1001',
      passengerName: 'Smt. Lakshmi Devi',
      contactNumber: '9848011223',
      bus: buses[5]._id,
      busNumber: buses[5].busNumber,
      category: 'Bus Breakdown',
      description: 'The 11:30 AM Polepalli to Guntur bus stopped near Tadikonda due to engine overheating. Requesting backup bus arrangement.',
      status: 'In Progress',
      resolutionRemarks: 'Depot mechanic dispatched; backup Express bus arranged for stranded passengers.',
      resolvedBy: admins[0]._id,
      isDemoData: true,
    },
    {
      complaintId: 'CMP-2026-1002',
      passengerName: 'K. Ravi Kumar',
      contactNumber: '9440122334',
      bus: buses[3]._id,
      busNumber: buses[3].busNumber,
      category: 'Bus Delay',
      description: '10:00 AM Narasaraopet bus was delayed by over 25 minutes without prior notice at Polepalli bus stop.',
      status: 'Pending',
      resolutionRemarks: '',
      isDemoData: true,
    },
    {
      complaintId: 'CMP-2026-1003',
      passengerName: 'Anonymous Passenger',
      contactNumber: '',
      bus: buses[2]._id,
      busNumber: buses[2].busNumber,
      category: 'Poor Bus Condition',
      description: 'Two window latches near the rear seats do not lock properly during dusty rural road stretches.',
      status: 'Pending',
      resolutionRemarks: '',
      isDemoData: true,
    },
    {
      complaintId: 'CMP-2026-1004',
      passengerName: 'P. Sai Charan',
      contactNumber: '9121044556',
      bus: buses[0]._id,
      busNumber: buses[0].busNumber,
      category: 'Irregular Timings',
      description: 'Evening return bus from Guntur to Polepalli arrived 15 minutes late continuously for two days.',
      status: 'Resolved',
      resolutionRemarks: 'Schedule buffer adjusted and driver instructed on peak-hour departure discipline.',
      resolvedBy: admins[0]._id,
      resolvedAt: daysOffset(-2),
      isDemoData: true,
    },
    {
      complaintId: 'CMP-2026-1005',
      passengerName: 'M. Padmavathi',
      contactNumber: '9989055667',
      bus: buses[1]._id,
      busNumber: buses[1].busNumber,
      category: 'Staff Behaviour',
      description: 'Requesting clearer announcement of intermediate stops near Tadikonda for elderly passengers.',
      status: 'Resolved',
      resolutionRemarks: 'Conductor briefed to announce major village stops clearly.',
      resolvedBy: admins[0]._id,
      resolvedAt: daysOffset(-5),
      isDemoData: true,
    },
  ]);

  // 8. Seed Sample Feedback
  await Feedback.insertMany([
    {
      passengerName: 'B. Harsha Vardhan',
      contactNumber: '9849012345',
      busNumber: 'AP-07-Z-0412',
      routeName: 'Polepalli - Guntur',
      rating: 5,
      category: 'Timeliness',
      message: 'The 06:00 AM Palle Velugu bus is very helpful for college students travelling from Polepalli to Guntur.',
      isReviewed: true,
      reviewedBy: admins[0]._id,
      reviewedAt: daysOffset(-3),
      adminNotes: 'Shared positive feedback with morning crew.',
      isDemoData: true,
    },
    {
      passengerName: 'V. Sunitha',
      contactNumber: '',
      busNumber: 'AP-07-Z-0418',
      routeName: 'Polepalli - Vijayawada',
      rating: 4,
      category: 'Suggestion',
      message: 'Please consider adding one more afternoon Express service from Polepalli to Vijayawada on weekends.',
      isReviewed: false,
      isDemoData: true,
    },
    {
      passengerName: 'T. Gopalakrishna',
      contactNumber: '9701122334',
      busNumber: 'AP-07-Z-0439',
      routeName: 'Polepalli - Tenali',
      rating: 5,
      category: 'Cleanliness',
      message: 'Seats and flooring in the Ultra Deluxe bus were clean and well maintained.',
      isReviewed: true,
      reviewedBy: admins[1]._id,
      reviewedAt: daysOffset(-1),
      adminNotes: 'Noted.',
      isDemoData: true,
    },
  ]);

  return { seeded: true, message: 'Demonstration data seeded successfully.' };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ force: true });
      console.log(result.message);
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Seeding failed:', error);
      await disconnectDB();
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
