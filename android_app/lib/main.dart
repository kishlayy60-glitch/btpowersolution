import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'models/models.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Initializes Firebase using google-services.json generated for Android
  runApp(const HelioTrackApp());
}

class HelioTrackApp extends StatelessWidget {
  const HelioTrackApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'HelioTrack Solar EPC',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF10B981), // Solar green accent
          brightness: Brightness.dark,
          surface: const Color(0xFF0F172A),
          background: const Color(0xFF020617),
        ),
      ),
      home: const AuthGateScreen(),
    );
  }
}

class AuthGateScreen extends StatefulWidget {
  const AuthGateScreen({super.key});

  @override
  State<AuthGateScreen> createState() => _AuthGateScreenState();
}

class _AuthGateScreenState extends State<AuthGateScreen> {
  bool isBoss = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.solar_power, color: Color(0xFFF59E0B)),
            SizedBox(width: 8),
            Text('HelioTrack Solar', style: TextStyle(fontWeight: FontWeight.bold)),
          ],
        ),
        actions: [
          TextButton.icon(
            onPressed: () {
              setState(() {
                isBoss = !isBoss;
              });
            },
            icon: Icon(isBoss ? Icons.shield : Icons.engineering, size: 18),
            label: Text(isBoss ? 'Boss Mode' : 'Worker Mode'),
          ),
        ],
      ),
      body: isBoss ? const AndroidBossDashboard() : const AndroidWorkerDashboard(),
    );
  }
}

class AndroidBossDashboard extends StatelessWidget {
  const AndroidBossDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: const Color(0xFF1E293B),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: const Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'RESIDENTIAL SOLAR — SITE A',
                  style: TextStyle(fontSize: 12, color: Color(0xFF10B981), fontWeight: FontWeight.bold),
                ),
                SizedBox(height: 4),
                Text(
                  'Vapi, Gujarat (5.0 kW)',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
                ),
                SizedBox(height: 8),
                Text('Weighted Installation Progress: 40%'),
                SizedBox(height: 6),
                LinearProgressIndicator(value: 0.4, color: Color(0xFF10B981)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        const Text('Field Worker Crew (4 Technicians)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        const SizedBox(height: 8),
        _buildWorkerCard('Rajesh Kumar', 'Electrical & Inverter', '2 Tasks Active'),
        _buildWorkerCard('Suresh Patel', 'Mounting & Structure', 'All Done ✓'),
        _buildWorkerCard('Amit Sharma', 'PV Panel Assembly', '1 Task Active'),
        _buildWorkerCard('Priya Verma', 'Testing & Commissioning', 'Pending Next Step'),
      ],
    );
  }

  static Widget _buildWorkerCard(String name, String role, String status) {
    return Card(
      color: const Color(0xFF1E293B),
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: const Color(0xFF10B981).withOpacity(0.2),
          child: Text(name[0], style: const TextStyle(color: Color(0xFF10B981))),
        ),
        title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(role, style: const TextStyle(fontSize: 12)),
        trailing: Text(status, style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 12)),
      ),
    );
  }
}

class AndroidWorkerDashboard extends StatelessWidget {
  const AndroidWorkerDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('My Field Tasks (Due Today)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        const SizedBox(height: 8),
        Card(
          color: const Color(0xFF1E293B),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    const Text('Task 5: DC Electrical Wiring', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(
                        color: Colors.amber.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text('10% Weight', style: TextStyle(fontSize: 10, color: Colors.amber, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                const Text(
                  'Route string wiring in UV conduit. Crimp MC4 connectors with calibrated tool.',
                  style: TextStyle(fontSize: 12, color: Colors.white70),
                ),
                const SizedBox(height: 12),
                ElevatedButton.icon(
                  onPressed: () {},
                  icon: const Icon(Icons.camera_alt, size: 16),
                  label: const Text('Update Progress & Photos'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF10B981),
                    foregroundColor: Colors.black,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
