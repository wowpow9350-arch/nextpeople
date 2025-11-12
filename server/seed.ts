import { storage } from "./storage";
import bcrypt from "bcrypt";

export async function seedDemoData() {
  try {
    console.log("Checking and seeding demo data...");

  const demoUsers = [
    {
      username: "user_jimin",
      password: "password123",
      phone: "01091112222",
      name: "김지민",
      nickname: "지민",
      gender: "female" as const,
      birthDate: "1995-03-15",
      photos: [],
      bio: "카페 투어와 사진 찍는 것을 좋아해요. 함께 맛있는 것 먹으러 가요!",
      height: 165,
      job: "마케터",
      education: "대학교 졸업",
      dateStyle: "활동적인",
      hobby: "사진 촬영",
      interestField: "카페 투어",
      offDayActivity: "전시회 관람",
      idealType: "유머러스하고 배려심 있는 분",
      interests: ["카페", "여행", "사진"],
      mbti: "ENFP",
      religion: "무교",
      drinking: "가끔",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
    {
      username: "user_soohyun",
      password: "password123",
      phone: "01091113333",
      name: "박수현",
      nickname: "수현",
      gender: "female" as const,
      birthDate: "1997-07-22",
      photos: [],
      bio: "운동과 건강한 라이프스타일을 추구합니다. 함께 운동하실 분 찾아요!",
      height: 168,
      job: "헬스 트레이너",
      education: "대학교 졸업",
      dateStyle: "건강한",
      hobby: "요가",
      interestField: "피트니스",
      offDayActivity: "등산",
      idealType: "건강을 중시하는 긍정적인 분",
      interests: ["운동", "요가", "등산"],
      mbti: "ESTJ",
      religion: "무교",
      drinking: "안 함",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
    {
      username: "user_yuna",
      password: "password123",
      phone: "01091114444",
      name: "최유나",
      nickname: "유나",
      gender: "female" as const,
      birthDate: "1996-11-08",
      photos: [],
      bio: "독서와 영화 감상을 좋아하는 조용한 성격이에요. 깊은 대화 나누고 싶어요.",
      height: 162,
      job: "편집자",
      education: "대학원 졸업",
      dateStyle: "차분한",
      hobby: "독서",
      interestField: "문학",
      offDayActivity: "영화 감상",
      idealType: "진지하고 대화가 통하는 분",
      interests: ["독서", "영화", "글쓰기"],
      mbti: "INFP",
      religion: "무교",
      drinking: "가끔",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
    {
      username: "user_minjae",
      password: "password123",
      phone: "01091115555",
      name: "이민재",
      nickname: "민재",
      gender: "male" as const,
      birthDate: "1994-05-20",
      photos: [],
      bio: "개발자입니다. 새로운 기술과 맛집 탐방을 좋아해요.",
      height: 178,
      job: "소프트웨어 엔지니어",
      education: "대학교 졸업",
      dateStyle: "편안한",
      hobby: "코딩",
      interestField: "IT",
      offDayActivity: "맛집 탐방",
      idealType: "서로 존중하며 성장하는 관계",
      interests: ["개발", "맛집", "음악"],
      mbti: "INTJ",
      religion: "무교",
      drinking: "적당히",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
    {
      username: "user_donghyun",
      password: "password123",
      phone: "01091116666",
      name: "정동현",
      nickname: "동현",
      gender: "male" as const,
      birthDate: "1993-09-14",
      photos: [],
      bio: "여행과 새로운 경험을 좋아하는 자유로운 영혼입니다.",
      height: 182,
      job: "여행 작가",
      education: "대학교 졸업",
      dateStyle: "모험적인",
      hobby: "여행",
      interestField: "여행",
      offDayActivity: "캠핑",
      idealType: "함께 세계를 탐험할 수 있는 분",
      interests: ["여행", "캠핑", "사진"],
      mbti: "ENFJ",
      religion: "무교",
      drinking: "자주",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
    {
      username: "user_jihoon",
      password: "password123",
      phone: "01091117777",
      name: "김지훈",
      nickname: "지훈",
      gender: "male" as const,
      birthDate: "1995-12-03",
      photos: [],
      bio: "음악을 사랑하는 뮤지션입니다. 함께 공연 보러 가실 분 찾아요.",
      height: 175,
      job: "음악가",
      education: "대학교 졸업",
      dateStyle: "감성적인",
      hobby: "기타 연주",
      interestField: "음악",
      offDayActivity: "공연 관람",
      idealType: "음악을 좋아하고 감성적인 분",
      interests: ["음악", "공연", "악기"],
      mbti: "ISFP",
      religion: "기독교",
      drinking: "가끔",
      smoking: "비흡연",
      bonus: 10,
      profileCompleted: true,
    },
  ];

    const createdUsers = [];
    for (const userData of demoUsers) {
      try {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = await storage.createUser({ ...userData, password: hashedPassword });
        createdUsers.push(user);
        console.log(`Created user: ${user.name} (${user.gender})`);
      } catch (error: any) {
        if (error.code === '23505') {
          console.log(`User ${userData.username} already exists, fetching...`);
          const existingUser = await storage.getUserByUsername(userData.username);
          if (existingUser) {
            createdUsers.push(existingUser);
            console.log(`User already exists: ${existingUser.name} (${existingUser.gender})`);
          } else {
            console.error(`Failed to fetch existing user: ${userData.username}`);
          }
        } else {
          console.error(`Failed to create user ${userData.username}:`, error.message);
          throw error;
        }
      }
    }

    if (createdUsers.length !== 6) {
      console.warn(`Warning: Expected 6 users but got ${createdUsers.length}`);
      console.log("Skipping interest creation due to missing users");
      return;
    }

    const [jimin, soohyun, yuna, minjae, donghyun, jihoon] = createdUsers;

    const demoInterests = [
    { fromUserId: minjae.id, toUserId: jimin.id },
    { fromUserId: minjae.id, toUserId: yuna.id },
    { fromUserId: donghyun.id, toUserId: jimin.id },
    { fromUserId: donghyun.id, toUserId: soohyun.id },
    { fromUserId: jihoon.id, toUserId: yuna.id },
    { fromUserId: jihoon.id, toUserId: jimin.id },
    { fromUserId: jimin.id, toUserId: minjae.id },
    { fromUserId: soohyun.id, toUserId: donghyun.id },
    { fromUserId: yuna.id, toUserId: jihoon.id },
    ];

    for (const interestData of demoInterests) {
    try {
      const existing = await storage.getInterest(interestData.fromUserId, interestData.toUserId);
      if (!existing) {
        await storage.createInterest(interestData);
        const fromUser = createdUsers.find(u => u.id === interestData.fromUserId);
        const toUser = createdUsers.find(u => u.id === interestData.toUserId);
        console.log(`Created interest: ${fromUser?.name} → ${toUser?.name}`);
      } else {
        const fromUser = createdUsers.find(u => u.id === interestData.fromUserId);
        const toUser = createdUsers.find(u => u.id === interestData.toUserId);
        console.log(`Interest already exists: ${fromUser?.name} → ${toUser?.name}`);
      }
    } catch (error: any) {
        console.error(`Failed to create interest:`, error.message);
      }
    }

    console.log("\nDemo data seed complete!");
    console.log(`Created/verified ${createdUsers.length} users and ${demoInterests.length} interests`);
    console.log("\nFemale users (recipients): 지민, 수현, 유나");
    console.log("Male users (senders): 민재, 동현, 지훈");
    console.log("\nYou can now:");
    console.log("1. Login as any female user to see received interests in /interests");
    console.log("2. Use 'bonus' to view interest cards (1 bonus per card)");
    console.log("3. Unviewed interests will be auto-refunded after 24 hours");
  } catch (error) {
    console.error("Failed to seed demo data:", error);
  }
}
