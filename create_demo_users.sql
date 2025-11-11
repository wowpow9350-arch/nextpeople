-- 데모 사용자 생성
INSERT INTO users (id, name, gender, birth_date, username, password, phone, bio, height, job, education, photos, interests, mbti, religion, drinking, smoking, profile_completed)
VALUES 
  ('temp-user-id', '나', 'male', '2000-01-01', 'demo_user', 'password123', '01000000000', '안녕하세요!', 175, '회사원', '대학교 졸업', ARRAY['https://via.placeholder.com/400'], ARRAY['여행', '운동'], 'ENFP', '무교', '가끔', '비흡연', true),
  ('demo-user-1', '김민지', 'female', '1998-03-15', 'user1', 'password123', '01011111111', '카페 투어 좋아해요 ☕', 162, '디자이너', '대학교 졸업', ARRAY['https://via.placeholder.com/400/FF69B4'], ARRAY['카페', '디자인', '영화'], 'INFP', '무교', '안함', '비흡연', true),
  ('demo-user-2', '이서연', 'female', '1999-07-22', 'user2', 'password123', '01022222222', '운동과 건강한 삶을 추구합니다 💪', 168, '트레이너', '대학교 졸업', ARRAY['https://via.placeholder.com/400/87CEEB'], ARRAY['운동', '요가', '건강'], 'ESFJ', '기독교', '안함', '비흡연', true),
  ('demo-user-3', '박지우', 'female', '2000-11-08', 'user3', 'password123', '01033333333', '책과 음악을 사랑하는 감성파 📚🎵', 165, '작가', '대학원 재학', ARRAY['https://via.placeholder.com/400/98FB98'], ARRAY['독서', '음악', '글쓰기'], 'INFJ', '무교', '가끔', '비흡연', true),
  ('demo-user-4', '최하은', 'female', '1997-05-30', 'user4', 'password123', '01044444444', '맛집 탐방 전문가입니다 🍽️', 160, '요리사', '요리학원 수료', ARRAY['https://via.placeholder.com/400/FFD700'], ARRAY['요리', '맛집', '베이킹'], 'ESFP', '무교', '가끔', '비흡연', true),
  ('demo-user-5', '정수아', 'female', '1998-09-12', 'user5', 'password123', '01055555555', '여행과 사진이 취미예요 ✈️📷', 167, '사진작가', '대학교 졸업', ARRAY['https://via.placeholder.com/400/DDA0DD'], ARRAY['여행', '사진', '카메라'], 'ENFJ', '무교', '가끔', '비흡연', true),
  ('demo-user-6', '강예린', 'female', '1999-02-18', 'user6', 'password123', '01066666666', '강아지와 산책하는 게 행복해요 🐕', 163, '수의사', '대학교 졸업', ARRAY['https://via.placeholder.com/400/F0E68C'], ARRAY['반려동물', '산책', '자연'], 'ISFJ', '무교', '안함', '비흡연', true),
  ('demo-user-7', '윤하영', 'female', '2000-04-25', 'user7', 'password123', '01077777777', '춤추고 노래하는 걸 좋아해요 🎤💃', 170, '댄서', '예술고등학교 졸업', ARRAY['https://via.placeholder.com/400/FFA07A'], ARRAY['춤', '노래', '공연'], 'ESFP', '무교', '가끔', '비흡연', true),
  ('demo-user-8', '임소영', 'female', '1998-12-03', 'user8', 'password123', '01088888888', '조용한 카페에서 책 읽는 게 좋아요 📖', 164, '편집자', '대학원 졸업', ARRAY['https://via.placeholder.com/400/E6E6FA'], ARRAY['독서', '글쓰기', '카페'], 'INTJ', '무교', '안함', '비흡연', true)
ON CONFLICT (id) DO NOTHING;
