function serverTimestamp() {
  return Math.floor(Date.now() / 1000);
}

const mockSettingValues = {
  hp_hud_hide: false,
  chat_hide: false,
  fashion_hide: false,
  crosshair_hide: false,
  prop_disable: false,
};

function buildMockMetadataSettings() {
  return [
    { icon: 'heroicons:heart-solid', name: 'hp_hud_hide', label: 'Hide HP Hud', value: mockSettingValues.hp_hud_hide },
    { icon: 'heroicons:chat-bubble-left-ellipsis-solid', name: 'chat_hide', label: 'Hide Chat', value: mockSettingValues.chat_hide },
    { icon: 'heroicons:sparkles-solid', name: 'fashion_hide', label: 'Fashion Hide', value: mockSettingValues.fashion_hide },
    { icon: 'ri:crosshair-2-fill', name: 'crosshair_hide', label: 'Hide Crosshair', value: mockSettingValues.crosshair_hide },
    { icon: 'ph:graphics-card-bold', name: 'prop_disable', label: 'Disable Prop Rendering (Use at your own risk)', value: mockSettingValues.prop_disable },
  ];
}

export default async (url, data) => {
  console.log('[dev]', url, data);

  if (url == 'ready') {
    setTimeout(() => {
      window.postMessage({ action: 'setDisplay', value: true, passthrough: 'sus' });
      startDevProfilePatchDemo();
    }, 100);
    return { result: true };
  };

  if (url == 'close') {
    window.postMessage({ action: 'setDisplay', value: false });
    return { result: true };
  }

  if (url == 'fetchMetadata') {
    const ts = serverTimestamp();
    return {
      result: true,
      server_timestamp: ts,
      value: {
        server_timestamp: ts,
        unread_message: 3,
        events: [
          {
            name: 'airdrop_purge',
            label: 'Airdrop Purge',
            time: ['14:30', '20:30', '01:00'],
          },
          {
            name: 'supply_box',
            label: 'Supply Box',
            time: ['EVERY 30 MINUTE'],
          },
          {
            name: 'gun_shop',
            label: 'Gun Shop',
            time: ['EVERY 60 MINUTE'],
          },
          {
            name: 'xo_quiz',
            label: 'XO Quiz',
            time: ['06:00', '12:00', '18:00', '00:00'],
            button: {
              display: false,
              label: 'Mark waypoint',
              value: 'xo_quiz',
            },
          },
          {
            name: 'fall_in_luv',
            label: 'Fall In Luv',
            time: ['13:00', '19:30', '23:30'],
          },
          {
            name: 'tdm',
            label: 'Team Deathmatch',
            time: ['06:00', '12:00'],
            button: {
              display: false,
              label: 'Mark waypoint',
              value: 'tdm',
            },
          },
          {
            name: 'ctf',
            label: 'Capture The Flag',
            time: ['06:00', '12:00'],
            button: {
              display: false,
              label: 'Mark waypoint',
              value: 'ctf',
            },
          },
          {
            name: 'car_racing',
            label: 'Car Racing',
            time: ['06:00', '12:00'],
            button: {
              display: true,
              label: 'Mark waypoint',
              value: 'car_racing',
            },
          },
        ],
        airdrops: [
          {
            name: 'gang_airdrop',
            label: 'Gang Airdrop',
            time: ['14:30', '15:00', '20:30', '21:00', '00:30', '01:00'],
          },
          {
            name: 'citizen_airdrop',
            label: 'Citizen Airdrop',
            time: ['13:00', '19:30', '23:30'],
          },
          // {
          //   name: 'council_airdrop',
          //   label: 'Council Airdrop',
          //   time: ['06:00', '12:00'],
          // },
          {
            name: 'family_airdrop',
            label: 'Family Airdrop',
            time: ['13:00', '19:30', '23:30'],
          },
          {
            name: 'agency_airdrop',
            label: 'Agency Airdrop',
            time: ['13:00', '19:30', '23:30'],
          },
        ],
        playtime: 3 * 3600 + 59 * 60,
        online_rewards: [
          { seconds: 3 * 3600, item: { name: 'item.svg', label: 'Itemname', count: 99 } },
          { seconds: 5 * 3600, item: { name: 'item.svg', label: 'Itemname', count: 99 } },
          { seconds: 8 * 3600, item: { name: 'item.svg', label: 'Itemname', count: 99 } },
          { seconds: 12 * 3600, item: { name: 'item.svg', label: 'Itemname', count: 99 } },
        ],
        settings: buildMockMetadataSettings(),
      }
    };
  }

  if (url == 'fetchUserProfile') {
    const idx = (tempProfileCursor++ % mockProfiles.length + mockProfiles.length) % mockProfiles.length;
    activeMockProfile = mockProfiles[2];
    return {
      result: true,
      server_timestamp: serverTimestamp(),
      value: activeMockProfile,
    };
  }

  if (url == 'fetchMessages') {
    await new Promise(r => setTimeout(() => r(), 200));
    const newestTestMail = mockMessages.find((m) => m.id === 'm-new');
    if (newestTestMail) {
      newestTestMail.date = formatMessageDateTime(new Date());
      newestTestMail.read = false;
    }
    const ts = serverTimestamp();
    return {
      result: true,
      server_timestamp: ts,
      value: mockMessages.map((message) => ({
        id: message.id,
        title: message.title,
        date: message.date,
        claimedAt: message.claimedAt || null,
        read: !!message.read,
        accept: message.accept ?? !!message.rewardsClaimed,
        has_items: !!(message.items?.length),
      })),
    }
  }

  if (url == 'fetchMessageBody') {
    // id
    const target = mockMessages.find((m) => m.id == data?.id);
    if (!target) return { result: false, message: 'message not found' };
    target.read = true; // also set it as read
    return {
      result: true,
      server_timestamp: serverTimestamp(),
      items: target.items || [],
      value: target.body || '',
      read: !!target.read,
      accept: target.accept ?? !!target.rewardsClaimed,
    };
  }

  if (url == 'actionMessageAcceptItems') {
    // id
    const target = mockMessages.find((m) => m.id == data?.id);
    if (!target) return { result: false, message: 'message not found' };
    if (target.accept || target.rewardsClaimed) {
      return { result: false, message: 'รับรางวัลจากจดหมายนี้แล้ว' };
    }
    if (!target.items?.length) {
      return { result: false, message: 'จดหมายนี้ไม่มีไอเทมให้รับ' };
    }
    target.accept = true;
    target.rewardsClaimed = true;
    target.read = true;
    target.claimedAt = formatMessageDateTime(new Date());
    return { result: true, claimedAt: target.claimedAt, accept: true };
  }

  if (url == 'actionMessageDelete') {
    // id
    const idx = mockMessages.findIndex((m) => m.id == data?.id);
    if (idx === -1) return { result: false, message: 'message not found' };
    mockMessages.splice(idx, 1);
    return { result: true };
  }

  if (url == 'actionEventCommit') {
    // key, value
    return { result: true, close: true };
  }

  if (url == 'fetchAirdropEvent') {
    // name
    const airdropTimesByName = {
      gang_airdrop: ['14:30', '15:00', '20:30', '21:00', '00:30', '01:00'],
      citizen_airdrop: ['13:00', '19:30', '23:30'],
      family_airdrop: ['13:00', '19:30', '23:30'],
      agency_airdrop: ['13:00', '19:30', '23:30'],
    };
    const times = airdropTimesByName[data?.name] || ['15:00', '21:00', '01:00'];
    const getNextSlot = () => {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const toMinutes = (slot) => {
        const [h, m] = String(slot).split(':').map(Number);
        return h * 60 + m;
      };
      const sorted = [...times].sort((a, b) => toMinutes(a) - toMinutes(b));
      return sorted.find((slot) => toMinutes(slot) >= nowMinutes) || sorted[0];
    };
    const tierLabelMap = {
      gang_airdrop: 'GANG',
      citizen_airdrop: 'CITIZEN',
      family_airdrop: 'FAMILY',
      agency_airdrop: 'AGENCY',
    };
    const tierLabel = tierLabelMap[data?.name] || 'GANG';
    return {
      result: true,
      times,
      nextTime: getNextSlot(),
      value: Array.from({ length: 4 }, (_, k) => ({
        label: `${tierLabel} - ${k + 1}`,
        players: '10/100',
        expire: +new Date() + 10000,
        joined: k == 0,
        value: {
          name: data?.name,
          queue: k + 1,
        }
      }))
    };
  }

  if (url == 'actionAirdropEventCommit') {
    // value
    return { result: true, close: true };
  }

  if (url == 'actionAirdropEventLeave') {
    // value
    return { result: true, close: true };
  }

  if (url == 'actionSettingSet') {
    const { name, value } = data || {};
    if (name in mockSettingValues) {
      mockSettingValues[name] = !!value;
    }
    return { result: true };
  }

  if (url == 'actionRedeemCode') {
    // code
    return { result: true, message: '' };
  }

  if (url == 'fetchInviteFriends') {
    await new Promise(r => setTimeout(() => r(), 500));
    const inviteRewards = inviteRewardMilestones.map((milestone, idx) => {
      const accepted = inviteState.current >= milestone;
      const base = inviteState.items[idx] || { name: 'item.svg', label: 'Itemname', count: 99 };
      return {
        ...base,
        number: milestone,
        redeemed: accepted,
      };
    });
    return {
      result: true,
      value: {
        my_code: inviteState.my_code,
        current: inviteState.current,
        total: inviteState.total,
        items: inviteRewards,
      }
    };
  }

  if (url == 'actionInviteFriendEnterCode') {
    // code
    const code = String(data?.code || '').trim();
    if (!code) return { result: false, message: 'invalid code' };
    if (inviteState.current < inviteState.total) {
      inviteState.current += 1;
    }
    return { result: true };
  }

  if (url == 'fetchDailyLogin') {
    await new Promise(r => setTimeout(() => r(), 400));
    const profileTier = ['normal', 'premium', 'super_premium'].includes(activeMockProfile?.tier)
      ? activeMockProfile.tier
      : 'normal';
    const apiUserTier = profileTier === 'normal' ? 'free' : profileTier;
    const clonedItems = mockDailyLoginItems.map((entry) => ({
      day: entry.day,
      items: {
        free: { ...entry.items.free },
        premium: { ...entry.items.premium },
      },
    }));
    const ts = serverTimestamp();
    return {
      result: true,
      server_timestamp: ts,
      value: {
        server_timestamp: ts,
        metadata: {
          user_tier: apiUserTier, // free, premium, super_premium
          current_day: 6,
          allow_backclaim: false,
          all_claimable: false,
        },
        tier_matrix: {
          free: ['free'],
          premium: ['free', 'premium'],
          super_premium: ['free', 'premium'],
        },
        labels: [
          { name: 'free', label: 'Free Daily Rewards' },
          { name: 'premium', label: 'Premium Daily Rewards' },
        ],
        items: clonedItems,
      }
    };
  }

  if (url == 'actionDailyLoginClaim') {
    // tier, day
    const tier = data?.tier;
    const day = Number(data?.day);
    const apiTier = tier === 'normal' ? 'free' : tier;
    if (!['free', 'premium'].includes(apiTier) || !Number.isFinite(day)) {
      return { result: false, message: 'invalid claim payload' };
    }
    const target = mockDailyLoginItems.find((entry) => entry.day === day);
    if (!target || !target.items?.[apiTier]) {
      return { result: false, message: 'daily login item not found' };
    }
    target.items[apiTier].accepted = true;
    return { result: true };
  }

  if (url == 'actionDailyLoginClaimAll') {
    mockDailyLoginItems.forEach((entry) => {
      ['free', 'premium'].forEach((tier) => {
        if (entry.items?.[tier] && !entry.items[tier].accepted) {
          entry.items[tier].accepted = true;
        }
      });
    });
    return { result: true };
  }

  if (url == 'fetchStoreEvents') {
    const now = serverTimestamp();
    const cooldownEndsAt = now + 20 * 60;
    const waitEndsAt = now + 4 * 60;
    const ts = serverTimestamp();
    return {
      result: true,
      server_timestamp: ts,
      value: {
        server_timestamp: ts,
        sections: [
          {
            key: 'citizen',
            label: 'Citizen Store',
            stores: [
              { id: 'citizen-1', name: 'ร้าน Great Ocean', status: 'in_cooldown', endsAt: cooldownEndsAt },
            ],
          },
          {
            key: 'family',
            label: 'Family Store',
            stores: [
              { id: 'family-1', name: 'ร้าน ในปั้มนอกเมือง', status: 'waiting_for_battle', endsAt: waitEndsAt },
              { id: 'family-2', name: 'ร้าน ในไร่', status: 'in_battle' },
              { id: 'family-3', name: 'ร้าน ข้างทะเลสาบ', status: 'in_cooldown', endsAt: cooldownEndsAt },
            ],
          },
          {
            key: 'gang_lady',
            label: 'Gang Lady Store',
            stores: [
              { id: 'gang_lady-1', name: 'ร้าน Pink Landmark', status: 'waiting_for_battle', endsAt: waitEndsAt },
              { id: 'gang_lady-2', name: 'ร้าน Vespucci', status: 'in_cooldown', endsAt: cooldownEndsAt },
            ],
          },
          {
            key: 'gang',
            label: 'Gang Store',
            stores: [
              { id: 'gang-1', name: 'ร้าน Mega Mall', status: 'in_cooldown', endsAt: now + 10 },
              { id: 'gang-2', name: 'ร้าน ริมทะเลบน', status: 'waiting_for_battle', endsAt: waitEndsAt },
              { id: 'gang-3', name: 'ร้าน Rebel ล่าง', status: 'ready' },
              { id: 'gang-4', name: 'ร้าน นี้สีแดง', status: 'in_battle' },
              { id: 'gang-5', name: 'ร้าน ธนาคารหลัก', status: 'in_cooldown', endsAt: cooldownEndsAt },
              { id: 'gang-6', name: 'ร้าน Red Landmark', status: 'ready' },
              { id: 'gang-7', name: 'ร้าน ปั้มบนเขา', status: 'waiting_for_battle', endsAt: waitEndsAt },
              { id: 'gang-8', name: 'ร้าน สนามบินล่าง', status: 'in_cooldown', endsAt: cooldownEndsAt },
              { id: 'gang-9', name: 'ร้าน Berry', status: 'ready' },
              { id: 'gang-10', name: 'ร้าน Snow Stone', status: 'in_battle' },
              { id: 'gang-11', name: 'ร้าน ริมทะเลล่าง', status: 'in_cooldown', endsAt: cooldownEndsAt },
            ],
          },
        ],
      },
    };
  }

  if (url == 'getServerTime') {
    return { result: true, time: Date.now() };
  }

  if (url == 'actionStoreSelect') {
    console.log('[dev] [store] actionStoreSelect', data);
    return { result: true };
  }

  if (url == 'actionOnlineReward') {
    // window: 3hr | 5hr | 8hr | 12hr, passthrough
    return { result: true, message: 'คุณได้รับไอเทมเรียบร้อยแล้ว' };
  }

  if (url == 'actionCommitExternal') {
    // value — couple_menu | gang_management (legacy)
    const value = data?.value;
    if (value === 'couple_menu') {
      return {
        result: true,
        close: true,
        message: 'เปิด Couple Menu แล้ว',
        value: mockCoupleMenu,
      };
    }
    if (value === 'gang_management') {
      return {
        result: true,
        close: true,
        message: 'เปิด Gang Management แล้ว',
        value: mockGangManagement,
      };
    }
    return {
      result: true,
      close: true,
    };
  }

  if (url == 'fetchCoupleMenu') {
    await new Promise((r) => setTimeout(() => r(), 200));
    return {
      result: true,
      message: 'เปิด Couple Menu แล้ว',
      close: false,
      value: mockCoupleMenu,
    };
  }

  if (url == 'fetchGangManagement') {
    await new Promise((r) => setTimeout(() => r(), 200));
    return {
      result: true,
      message: 'เปิด Gang Management แล้ว',
      close: false,
      value: mockGangManagement,
    };
  }

  console.warn('[_dev.js]', `Path "${url}" not definded!`, data);
  return { result: false, message: `Well, there isn't this api yet in a _dev.js` }
}


const tempKV = {};
const formatMessageDateTime = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const mockCoupleMenu = {
  partner: {
    name: '[LUV]Partner Luv',
    id: '5678',
    online: true,
  },
  relationship: {
    level: 3,
    label: 'Close Bond',
    progress: 68,
    maxProgress: 100,
  },
  activities: [
    { key: 'date', label: 'Date Night', available: true },
    { key: 'gift', label: 'Send Gift', available: true },
    { key: 'quest', label: 'Couple Quest', available: false, countdown: '02:15:00' },
  ],
};

const mockGangManagement = {
  gang: {
    name: '[LUV] Panda Gang',
    tag: 'PNDA',
    tier: 2,
    members: 24,
    maxMembers: 30,
  },
  role: 'Leader',
  treasury: 1250000,
  territories: [
    { id: 't1', name: 'Gang Store 1', status: 'controlled' },
    { id: 't2', name: 'Gang Store 2', status: 'contested' },
  ],
  pendingRequests: 3,
};

const mockProfiles = [
  {
    name: '[LUV]Panda Normal',
    id: '1234',
    gender: 'Male',
    job: 'ออกเวร - สภา',
    phoneNumber: '159753',
    playerOnline: 1600,
    tier: 'normal',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LuvPanda1',
  },
  {
    name: '[LUV]Panda SuperPremium',
    id: '2245',
    gender: 'Female',
    job: 'เข้าเวร - หมอ',
    phoneNumber: '994769',
    playerOnline: 1588,
    tier: 'super_premium',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LuvPanda2',
  },
  {
    name: '[LUV]Panda Premium',
    id: '3344',
    gender: 'Male',
    job: 'เข้าเวร - ตำรวจ',
    phoneNumber: '881122',
    playerOnline: 1420,
    tier: 'premium',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LuvPremium',
  },
];

let devProfilePatchTimer;
function startDevProfilePatchDemo() {
  if (devProfilePatchTimer) clearInterval(devProfilePatchTimer);
  let online = mockProfiles[0].playerOnline ?? 1600;
  devProfilePatchTimer = setInterval(() => {
    online += Math.floor(Math.random() * 5) - 2;
    window.postMessage({ action: 'updateUserProfile', payload: { playerOnline: Math.max(0, online) } });
  }, 8000);
}
const mockMessages = [
  {
    id: 'm-new',
    title: 'จดหมายใหม่ — ทดสอบเรียงบนสุด',
    date: formatMessageDateTime(new Date()),
    read: false,
    accept: false,
    body: 'ข้อความนี้ควรอยู่<strong>บนสุดสุด</strong>ของรายการเมื่อเปิด Mailbox ครับ<br>— ทีมงาน LUV TOWN',
    items: [],
  },
  {
    id: 'm1',
    title: 'ยินดีต้อนรับเข้าสู่ประเทศ Luv Town',
    date: '21/01/2026, 12:07',
    read: false,
    accept: true,
    body:
      'ขอบคุณที่เลือกมาร่วมเดินทางไปกับเรา เมืองของเรามีทั้งงาน อาชีพ กิจกรรม และชุมชนที่อบอุ่นให้คุณได้ค้นหา\n\nคำแนะนำสั้น ๆ สำหรับมือใหม่\n• ดูรายละเอียดระบบและติดตามกิจกรรมได้ผ่าน Smart Menu [F2]\n• ศึกษากฎเมือง/ประเภทอาชีพและกิจกรรม เพื่อประโยชน์ของคุณเองและส่วนรวม\n• สำรวจแผนที่ จุดทำงาน และร้านค้าสำคัญให้คุ้นมือ\n• ตรวจสอบรายการสิ่งของที่เริ่มต้น เพื่อวางแผนการใช้ชีวิตและกำหนดเป้าหมายในเมือง\n\nหากมีคำถาม ใช้ช่องทางช่วยเหลือในเกมหรือสอบถามเพื่อน ๆ ได้เสมอ 🎉',
    items: [
      { count: 99, name: 'item.svg', label: 'Itemname' },
      { count: 99, name: 'item.svg', label: 'Itemname' },
      { count: 99, name: 'item.svg', label: 'Itemname' },
      { count: 99, name: 'item.svg', label: 'Itemname' },
      { count: 99, name: 'item.svg', label: 'Itemname' },
      { count: 99, name: 'item.svg', label: 'Itemname' },
    ],
  },
  {
    id: 'm2',
    title: 'ขอขอบคุณผู้สนับสนุน Luv Town',
    date: '21/01/2026, 12:07',
    read: false,
    accept: false,
    body: 'จดหมายฉบับที่สอง — อัปเดตกิจกรรมและรางวัลพิเศษสำหรับผู้เล่นใหม่\n\nLorem ipsum dolor sit amet consectetur. Neque dolor elementum quis at scelerisque id vulputate vulputate.',
    items: [
      { count: 5, name: 'item.svg', label: 'Starter' },
      { count: 1, name: 'item.svg', label: 'Bonus' },
    ],
  },
  {
    id: 'm3',
    title: 'ยินดีต้อนรับเข้าสู่ประเทศ Luv Town',
    date: '20/01/2026, 18:30',
    read: false,
    accept: false,
    body: 'แจ้งเตือน: มีไอเทมรอรับจากกิจกรรมล็อกอิน กด Claim reward ด้านล่างเมื่อพร้อม',
    items: [{ count: 10, name: 'item.svg', label: 'Daily' }],
  },
  {
    id: 'm4',
    title: 'ยินดีต้อนรับเข้าสู่ประเทศ Luv Town',
    date: '19/01/2026, 09:00',
    read: true,
    accept: true,
    claimedAt: '19/01/2026, 10:15',
    body: 'ข้อความเก่าที่อ่านแล้ว — เนื้อหาสั้น ๆ เพื่อทดสอบการเลื่อนและสไตล์จาง',
    items: [],
  },
  {
    id: 'm5',
    title: 'ยินดีต้อนรับเข้าสู่ประเทศ Luv Town',
    date: '18/01/2026, 22:15',
    read: true,
    accept: false,
    body: 'อีกหนึ่งข้อความจากระบบ สำหรับทดสอบรายการด้านซ้าย',
    items: [],
  },
  {
    id: 'm6',
    title: 'ยินดีต้อนรับเข้าสู่ประเทศ Luv Town',
    date: '17/01/2026, 08:45',
    read: true,
    accept: false,
    body: 'ข้อความล่าสุดในรายการทดสอบ',
    items: [],
  },
];
const mockDailyLoginItems = Array.from({ length: 30 }, (_, k) => ({
  day: k + 1,
  items: {
    free: { name: 'item.svg', label: 'Itemname', count: 99, accepted: k < 3 },
    premium: { name: 'item.svg', label: 'Itemname', count: 99, accepted: false },
  }
}));
const inviteRewardMilestones = [1, 3, 5, 10, 15, 20, 25, 30];
const inviteState = {
  my_code: 'Asluvcodexx',
  current: 0,
  total: 30,
  items: inviteRewardMilestones.map(() => ({
    name: 'item.svg',
    label: 'Itemname',
    count: 99,
  })),
};
let tempProfileCursor = 0;
let activeMockProfile = mockProfiles[0];

export const kv = async (url, data) => {
  console.log('[dev/kv]', url, data);

  if (url == 'fetch') {
    return { result: true, value: tempKV[data?.key] || '' }
  }

  if (url == 'save') {
    tempKV[data?.key] = data?.value;
    return { result: true }
  }

  console.warn('[_dev.js/kv]', `Path "${url}" not definded!`, data);
  return { result: false, message: `Well, there isn't this api yet in a _dev.js` }
}
