class UserProfile {
  final String uid;
  final String displayName;
  final String email;
  final String role; // 'boss' | 'worker'
  final String companyId;
  final bool active;
  final String? phone;
  final String? specialty;

  UserProfile({
    required this.uid,
    required this.displayName,
    required this.email,
    required this.role,
    required this.companyId,
    required this.active,
    this.phone,
    this.specialty,
  });

  factory UserProfile.fromMap(Map<String, dynamic> data, String id) {
    return UserProfile(
      uid: data['uid'] ?? id,
      displayName: data['displayName'] ?? 'Technician',
      email: data['email'] ?? '',
      role: data['role'] ?? 'worker',
      companyId: data['companyId'] ?? 'solar-corp-india',
      active: data['active'] ?? true,
      phone: data['phone'],
      specialty: data['specialty'],
    );
  }
}

class Project {
  final String id;
  final String companyId;
  final String projectName;
  final String clientName;
  final String location;
  final double capacityKw;
  final String startDate;
  final String deadline;
  final String status;
  final double weightedProgress;
  final String? description;

  Project({
    required this.id,
    required this.companyId,
    required this.projectName,
    required this.clientName,
    required this.location,
    required this.capacityKw,
    required this.startDate,
    required this.deadline,
    required this.status,
    required this.weightedProgress,
    this.description,
  });

  factory Project.fromMap(Map<String, dynamic> data, String id) {
    return Project(
      id: id,
      companyId: data['companyId'] ?? '',
      projectName: data['projectName'] ?? 'Solar Site',
      clientName: data['clientName'] ?? '',
      location: data['location'] ?? '',
      capacityKw: (data['capacityKw'] as num?)?.toDouble() ?? 5.0,
      startDate: data['startDate'] ?? '',
      deadline: data['deadline'] ?? '',
      status: data['status'] ?? 'planning',
      weightedProgress: (data['weightedProgress'] as num?)?.toDouble() ?? 0.0,
      description: data['description'],
    );
  }
}

class TaskItem {
  final String id;
  final String projectId;
  final String title;
  final String instructions;
  final List<String> assignedWorkerIds;
  final double weight;
  final String status; // 'pending' | 'in_progress' | 'completed'
  final double? partialProgress;
  final String dueDate;
  final bool photoRequired;

  TaskItem({
    required this.id,
    required this.projectId,
    required this.title,
    required this.instructions,
    required this.assignedWorkerIds,
    required this.weight,
    required this.status,
    this.partialProgress,
    required this.dueDate,
    this.photoRequired = false,
  });

  factory TaskItem.fromMap(Map<String, dynamic> data, String id) {
    return TaskItem(
      id: id,
      projectId: data['projectId'] ?? '',
      title: data['title'] ?? '',
      instructions: data['instructions'] ?? '',
      assignedWorkerIds: List<String>.from(data['assignedWorkerIds'] ?? []),
      weight: (data['weight'] as num?)?.toDouble() ?? 10.0,
      status: data['status'] ?? 'pending',
      partialProgress: (data['partialProgress'] as num?)?.toDouble(),
      dueDate: data['dueDate'] ?? '',
      photoRequired: data['photoRequired'] ?? false,
    );
  }
}
