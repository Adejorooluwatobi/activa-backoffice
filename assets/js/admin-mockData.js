/**
 * Activa System Admin Backoffice — Mock Data Store
 * Conforms to BackofficeController DTOs and Activa Domain entities
 */

const ADMIN_INITIAL_DATA = {
  currentAdmin: {
    id: 'usr-admin-marcus',
    name: 'Dr. Marcus Adeyemi',
    email: 'marcus.adeyemi@activa.org',
    role: 'SuperAdmin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    title: 'Platform Governance Lead'
  },

  metrics: {
    totalUsers: 1485,
    activeUsers: 1042,
    totalGroups: 34,
    totalLectures: 178,
    totalQuestions: 940,
    totalAnswers: 2865,
    totalReputationPoints: 64890,
    weeklyGrowth: {
      usersPercent: '+12.4%',
      questionsPercent: '+18.1%',
      discussionsPercent: '+24.6%'
    }
  },

  users: [
    {
      id: 'usr-tobi-001',
      fullName: 'Tobi Adejoro',
      email: 'tobi.adejoro@activa.org',
      role: 'Group Admin',
      reputationScore: 1280,
      isActive: true,
      hasCompletedOnboarding: true,
      createdAt: '2026-09-12T10:14:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      groupsCount: 3,
      questionsCount: 14,
      answersCount: 32,
      banReason: null
    },
    {
      id: 'usr-sarah-002',
      fullName: 'Sarah Jenkins',
      email: 'sarah.jenkins@fellowship.org',
      role: 'Group Admin',
      reputationScore: 2450,
      isActive: true,
      hasCompletedOnboarding: true,
      createdAt: '2026-08-01T08:30:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
      groupsCount: 4,
      questionsCount: 8,
      answersCount: 54,
      banReason: null
    },
    {
      id: 'usr-emmanuel-003',
      fullName: 'Pastor Emmanuel O.',
      email: 'emmanuel@graceoutreach.org',
      role: 'Group Admin',
      reputationScore: 1980,
      isActive: true,
      hasCompletedOnboarding: true,
      createdAt: '2026-08-15T14:20:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      groupsCount: 2,
      questionsCount: 21,
      answersCount: 40,
      banReason: null
    },
    {
      id: 'usr-david-004',
      fullName: 'David Adeleke',
      email: 'david.a@outreach.org',
      role: 'Member',
      reputationScore: 940,
      isActive: true,
      hasCompletedOnboarding: true,
      createdAt: '2026-09-28T11:05:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      groupsCount: 2,
      questionsCount: 12,
      answersCount: 18,
      banReason: null
    },
    {
      id: 'usr-rebecca-005',
      fullName: 'Rebecca Vance',
      email: 'rebecca.v@leaders.net',
      role: 'Member',
      reputationScore: 820,
      isActive: true,
      hasCompletedOnboarding: true,
      createdAt: '2026-10-02T16:45:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      groupsCount: 3,
      questionsCount: 9,
      answersCount: 15,
      banReason: null
    },
    {
      id: 'usr-grace-006',
      fullName: 'Grace Adewale',
      email: 'grace.adewale@gmail.com',
      role: 'Member',
      reputationScore: 310,
      isActive: true,
      hasCompletedOnboarding: false,
      createdAt: '2026-10-20T09:12:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
      groupsCount: 1,
      questionsCount: 3,
      answersCount: 5,
      banReason: null
    },
    {
      id: 'usr-bot-007',
      fullName: 'Crypto Promoter Bot',
      email: 'invest-now@fastcrypto.biz',
      role: 'Member',
      reputationScore: 10,
      isActive: false,
      hasCompletedOnboarding: false,
      createdAt: '2026-11-01T04:11:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
      groupsCount: 1,
      questionsCount: 2,
      answersCount: 0,
      banReason: 'Automated spam distribution in Q&A discussions'
    },
    {
      id: 'usr-spammer-008',
      fullName: 'Spam User #491',
      email: 'lead-generation@scamleads.net',
      role: 'Member',
      reputationScore: 0,
      isActive: false,
      hasCompletedOnboarding: false,
      createdAt: '2026-10-30T19:22:00Z',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&auto=format&fit=crop&q=80',
      groupsCount: 0,
      questionsCount: 1,
      answersCount: 0,
      banReason: 'Phishing link disguised as course attachment'
    }
  ],

  groups: [
    {
      id: 'grp-grace-01',
      name: 'Grace Outreach & Study Network',
      category: 'Church & Ministry',
      description: 'Transformational discipleship, community outreach, and grassroots leadership.',
      membersCount: 284,
      lecturesCount: 6,
      joinPolicy: 'Open',
      creatorName: 'Tobi Adejoro',
      creatorEmail: 'tobi.adejoro@activa.org',
      status: 'Active',
      isVerified: true,
      createdAt: '2026-08-10T12:00:00Z',
      topics: ['CommunityOutreach', 'BiblicalEthics', 'RetentionMetrics']
    },
    {
      id: 'grp-leadership-02',
      name: 'NGO Leadership & Ethics Forum',
      category: 'NGO & Non-Profit',
      description: 'Strategic planning, financial accountability, and governance frameworks for non-profit executives.',
      membersCount: 192,
      lecturesCount: 8,
      joinPolicy: 'ApprovalRequired',
      creatorName: 'Sarah Jenkins',
      creatorEmail: 'sarah.jenkins@fellowship.org',
      status: 'Active',
      isVerified: true,
      createdAt: '2026-08-20T15:30:00Z',
      topics: ['LeadershipPrinciples', 'Governance', 'FundraisingEthics']
    },
    {
      id: 'grp-youth-03',
      name: 'Community Youth Ministry & Mentorship',
      category: 'Study Group',
      description: 'Engaging the next generation with contemporary ethics, vocational coaching, and digital study tools.',
      membersCount: 145,
      lecturesCount: 4,
      joinPolicy: 'Open',
      creatorName: 'Pastor Emmanuel O.',
      creatorEmail: 'emmanuel@graceoutreach.org',
      status: 'Active',
      isVerified: false,
      createdAt: '2026-09-01T11:00:00Z',
      topics: ['YouthMentorship', 'VocationalCoaching', 'Discipleship']
    },
    {
      id: 'grp-stewardship-04',
      name: 'Kingdom Financial Stewardship',
      category: 'Church & Ministry',
      description: 'Biblical economics, debt-free living principles, and community micro-investment funds.',
      membersCount: 310,
      lecturesCount: 10,
      joinPolicy: 'Open',
      creatorName: 'David Adeleke',
      creatorEmail: 'david.a@outreach.org',
      status: 'Active',
      isVerified: true,
      createdAt: '2026-08-28T09:45:00Z',
      topics: ['Stewardship', 'FinancialEthics', 'MicroGrants']
    },
    {
      id: 'grp-volunteers-05',
      name: 'Global Disaster Relief & Field Volunteers',
      category: 'NGO & Non-Profit',
      description: 'Rapid response volunteer coordination, trauma-informed care, and emergency supply logistics.',
      membersCount: 420,
      lecturesCount: 7,
      joinPolicy: 'ApprovalRequired',
      creatorName: 'Rebecca Vance',
      creatorEmail: 'rebecca.v@leaders.net',
      status: 'Active',
      isVerified: true,
      createdAt: '2026-09-15T14:15:00Z',
      topics: ['DisasterResponse', 'VolunteerLogistics', 'FirstAid']
    }
  ],

  moderationQueue: [
    {
      id: 'mod-001',
      targetType: 'Question',
      targetId: 'q-spam-99',
      groupName: 'Grace Outreach & Study Network',
      groupId: 'grp-grace-01',
      title: 'Guaranteed 500% ROI in 24 hours! Click WhatsApp link below',
      bodyText: 'Contact our broker on WhatsApp +1-800-FAKE-COIN to multiply your church donation fund instantly with zero risk!',
      authorName: 'Crypto Promoter Bot',
      authorEmail: 'invest-now@fastcrypto.biz',
      authorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
      flaggedBy: 'Pastor Emmanuel O.',
      flagReason: 'Financial scam & unauthorized commercial solicitation',
      flaggedAt: '2026-11-05T18:24:00Z',
      status: 'Pending'
    },
    {
      id: 'mod-002',
      targetType: 'Answer',
      targetId: 'ans-toxic-82',
      groupName: 'NGO Leadership & Ethics Forum',
      groupId: 'grp-leadership-02',
      title: 'Re: How to handle difficult board members?',
      bodyText: 'This question is completely stupid. Anyone asking this clearly has zero intelligence and should resign immediately.',
      authorName: 'Spam User #491',
      authorEmail: 'lead-generation@scamleads.net',
      authorAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&auto=format&fit=crop&q=80',
      flaggedBy: 'Sarah Jenkins',
      flagReason: 'Harassment and personal attack violating Code of Conduct',
      flaggedAt: '2026-11-05T19:10:00Z',
      status: 'Pending'
    },
    {
      id: 'mod-003',
      targetType: 'Question',
      targetId: 'q-offtopic-12',
      groupName: 'Community Youth Ministry & Mentorship',
      groupId: 'grp-youth-03',
      title: 'Free essay writing service for university students',
      bodyText: 'Do not do your homework yourself! Our expert writers will do all assignments for just $10 per page.',
      authorName: 'External Guest',
      authorEmail: 'paperhelp@ghostwriter.cc',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      flaggedBy: 'David Adeleke',
      flagReason: 'Academic dishonesty and spam service advertising',
      flaggedAt: '2026-11-04T12:05:00Z',
      status: 'Pending'
    }
  ],

  surveyQuestions: [
    {
      id: 'sq-001',
      questionText: 'What primary organizational community are you seeking to build or join?',
      questionType: 'SingleChoice',
      sortOrder: 1,
      options: [
        { optionText: 'Church Congregation or Discipleship Study', categoryTag: 'Church & Ministry', sortOrder: 1 },
        { optionText: 'Non-Profit, NGO, or Grassroots Humanitarian', categoryTag: 'NGO & Non-Profit', sortOrder: 2 },
        { optionText: 'Youth Ministry or Vocational Mentorship', categoryTag: 'Study Group', sortOrder: 3 },
        { optionText: 'Independent Fellowship / Bible Study Circle', categoryTag: 'Church & Ministry', sortOrder: 4 }
      ]
    },
    {
      id: 'sq-002',
      questionText: 'What leadership or contribution role fits your intent on Activa?',
      questionType: 'SingleChoice',
      sortOrder: 2,
      options: [
        { optionText: 'Lead Teacher / Group Administrator', categoryTag: 'LeadershipPrinciples', sortOrder: 1 },
        { optionText: 'Active Participant & Question Contributor', categoryTag: 'CommunityOutreach', sortOrder: 2 },
        { optionText: 'Volunteer Coordinator & Logistics Organizer', categoryTag: 'VolunteerLogistics', sortOrder: 3 },
        { optionText: 'Curious Learner exploring study content', categoryTag: 'Discipleship', sortOrder: 4 }
      ]
    },
    {
      id: 'sq-003',
      questionText: 'Select topics you want to actively research and discuss:',
      questionType: 'MultiChoice',
      sortOrder: 3,
      options: [
        { optionText: 'Community Outreach & Volunteer Retention', categoryTag: 'CommunityOutreach', sortOrder: 1 },
        { optionText: 'Biblical Ethics & Servant Leadership', categoryTag: 'BiblicalEthics', sortOrder: 2 },
        { optionText: 'Non-Profit Governance & Stewardship', categoryTag: 'FundraisingEthics', sortOrder: 3 },
        { optionText: 'Emergency Relief & Disaster Response', categoryTag: 'DisasterResponse', sortOrder: 4 }
      ]
    }
  ],

  auditLogs: [
    {
      id: 'aud-001',
      userId: 'usr-admin-marcus',
      userEmail: 'marcus.adeyemi@activa.org',
      action: 'UserBanned',
      entityType: 'User',
      entityId: 'usr-bot-007',
      oldValueJson: JSON.stringify({ id: 'usr-bot-007', isActive: true, role: 'Member' }, null, 2),
      newValueJson: JSON.stringify({ id: 'usr-bot-007', isActive: false, banReason: 'Automated spam distribution in Q&A discussions' }, null, 2),
      ipAddress: '192.168.1.104',
      createdAt: '2026-11-05T20:15:32Z'
    },
    {
      id: 'aud-002',
      userId: 'usr-admin-marcus',
      userEmail: 'marcus.adeyemi@activa.org',
      action: 'SurveyQuestionCreated',
      entityType: 'SurveyQuestion',
      entityId: 'sq-003',
      oldValueJson: null,
      newValueJson: JSON.stringify({ questionText: 'Select topics you want to actively research and discuss', optionsCount: 4 }, null, 2),
      ipAddress: '192.168.1.104',
      createdAt: '2026-11-05T18:40:11Z'
    },
    {
      id: 'aud-003',
      userId: 'usr-tobi-001',
      userEmail: 'tobi.adejoro@activa.org',
      action: 'LecturePublished',
      entityType: 'Lecture',
      entityId: 'lec-04',
      oldValueJson: JSON.stringify({ id: 'lec-04', status: 'Draft' }, null, 2),
      newValueJson: JSON.stringify({ id: 'lec-04', status: 'Published', title: 'Community Outreach & Ethical Foundations' }, null, 2),
      ipAddress: '10.0.4.82',
      createdAt: '2026-11-04T14:32:00Z'
    },
    {
      id: 'aud-004',
      userId: 'usr-admin-marcus',
      userEmail: 'marcus.adeyemi@activa.org',
      action: 'GroupVerified',
      entityType: 'Group',
      entityId: 'grp-grace-01',
      oldValueJson: JSON.stringify({ isVerified: false }, null, 2),
      newValueJson: JSON.stringify({ isVerified: true, badge: 'Official Community' }, null, 2),
      ipAddress: '192.168.1.104',
      createdAt: '2026-11-03T11:22:45Z'
    },
    {
      id: 'aud-005',
      userId: 'usr-admin-marcus',
      userEmail: 'marcus.adeyemi@activa.org',
      action: 'DiscussionItemDeleted',
      entityType: 'Question',
      entityId: 'q-spam-88',
      oldValueJson: JSON.stringify({ title: 'Illegal pharmaceutical ads', status: 'Published' }, null, 2),
      newValueJson: JSON.stringify({ status: 'Deleted', reason: 'Spam and prohibited solicitation' }, null, 2),
      ipAddress: '192.168.1.104',
      createdAt: '2026-11-02T09:15:00Z'
    }
  ],

  settings: {
    apiUrl: 'http://localhost:5000',
    useLiveApi: false,
    reputationWeights: {
      questionAsked: 5,
      answerSubmitted: 2,
      answerAccepted: 15,
      upvoteReceived: 10,
      downvotePenalty: 2
    },
    platformName: 'Activa Platform',
    maintenanceMode: false
  }
};
