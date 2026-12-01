// HÌNH MINH HOẠ CÁC NGÀNH của trang Tokutei (user 01/12) - cùng kiểu KaiwaBookArt.jsx: khung 220x170, nền tròn nhạt,
// nét phẳng bo tròn, nhãn tên ngành chữ Nhật; mỗi phần tử cách mép khung >= ~8 đơn vị. Bóng elip dưới chân do KaiwaBookArt vẽ.
// Ngành thực phẩm vẽ sẵn trong KaiwaBookArt.jsx (ThucPham).

const JP = "'Klee One', 'Noto Sans JP', 'Yu Gothic', 'Meiryo', sans-serif";

const Nen = ({ mau }) => <circle cx="110" cy="86" r="68" fill={mau} />;
const Nhan = ({ x = 166, y = 33, chu, mau }) => {
    const w = chu.length * 15 + 18;
    return (<>
        <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="13" fill="white" stroke={mau} strokeWidth="2" />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill={mau} fontFamily={JP}>{chu}</text>
    </>);
};
const Banh = ({ cx, cy, r }) => (<>
    <circle cx={cx} cy={cy} r={r} fill="#1F2937" />
    <circle cx={cx} cy={cy} r={r * 0.42} fill="#CBD5E1" />
</>);
const BanhRang = ({ cx, cy, r, mau, lech = 0 }) => (<>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x={cx - r * 0.2} y={cy - r * 1.28} width={r * 0.4} height={r * 0.5} rx="2" fill={mau} transform={`rotate(${a + lech} ${cx} ${cy})`} />
    ))}
    <circle cx={cx} cy={cy} r={r} fill={mau} />
    <circle cx={cx} cy={cy} r={r * 0.4} fill="white" />
</>);

// Xây dựng: cần cẩu tháp + khung nhà đang dựng
function XayDung() {
    return (<>
        <Nen mau="#FEF3C7" />
        <rect x="112" y="76" width="62" height="66" fill="white" stroke="#64748B" strokeWidth="2.5" />
        <path d="M112 98h62M112 120h62M133 76v66M154 76v66" stroke="#94A3B8" strokeWidth="2" />
        <rect x="116" y="124" width="13" height="18" fill="#93C5FD" />
        <rect x="137" y="102" width="13" height="12" rx="2" fill="#BFDBFE" />
        <path d="M58 140V44M34 44h94" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
        <path d="M52 136l12-16M64 136l-12-16M52 106l12-16M64 106l-12-16M52 76l12-16M64 76l-12-16" stroke="#B45309" strokeWidth="1.8" />
        <path d="M58 26L40 42M58 26l56 16M58 26v16" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        <rect x="32" y="48" width="17" height="13" rx="2" fill="#475569" />
        <path d="M104 48v18" stroke="#475569" strokeWidth="2" />
        <rect x="89" y="66" width="30" height="7" rx="2" fill="#EF4444" />
        <rect x="30" y="140" width="160" height="9" rx="4.5" fill="#D97706" />
        <Nhan chu="建設" mau="#B45309" />
    </>);
}

// Hộ lý: nhân viên chăm sóc đẩy xe lăn cho cụ
function HoLy() {
    return (<>
        <Nen mau="#FCE7F3" />
        <path d="M44 144V96a21 21 0 0 1 42 0v48z" fill="#2DD4BF" />
        <rect x="54" y="104" width="22" height="40" rx="6" fill="white" />
        <circle cx="66" cy="55" r="16" fill="#FED7AA" />
        <path d="M49 55a17 17 0 0 1 34-1c-9 1-17-3-21-8-3 4-7 8-13 9z" fill="#334155" />
        <path d="M61 58h.1M73 58h.1" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M62 64q5 4 10 0" fill="none" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
        <path d="M98 84v32h42l12 22h10" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M101 112V92a15 15 0 0 1 30 0v20z" fill="#A78BFA" />
        <path d="M114 110h24l9 24" fill="none" stroke="#6366F1" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="116" cy="65" r="14" fill="#FED7AA" />
        <path d="M102 64a14 14 0 0 1 28-1c-9-5-18-6-28 1z" fill="#CBD5E1" />
        <path d="M112 68h.1M122 68h.1" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
        <path d="M80 96q10 6 18-8" fill="none" stroke="#FED7AA" strokeWidth="7" strokeLinecap="round" />
        <circle cx="105" cy="124" r="21" fill="none" stroke="#334155" strokeWidth="5" />
        <circle cx="105" cy="124" r="4.5" fill="#334155" />
        <circle cx="154" cy="140" r="8" fill="#334155" />
        <path d="M168 96c-8-7-14-12-14-19a7.5 7.5 0 0 1 14-4 7.5 7.5 0 0 1 14 4c0 7-6 12-14 19z" fill="#FB7185" />
        <Nhan chu="介護" mau="#BE185D" />
    </>);
}

// Nông nghiệp: máy cày trên đồng, mặt trời, mầm cây
function NongNghiep() {
    const Mam = ({ x, y }) => (<>
        <path d={`M${x} ${y}v-13`} stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <path d={`M${x} ${y - 11}c-11 1-12-9-12-9s11-2 12 9zM${x} ${y - 13}c1-11 12-10 12-10s0 11-12 10z`} fill="#22C55E" />
    </>);
    return (<>
        <Nen mau="#ECFCCB" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="48" y1="19" x2="48" y2="23" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 48 40)`} />)}
        <circle cx="48" cy="40" r="13" fill="#FDE047" />
        <path d="M24 126q40-20 86-8t86-4v32H24z" fill="#BEF264" />
        <path d="M30 142q46-12 80-4t78-5" fill="none" stroke="#A16207" strokeWidth="4" strokeLinecap="round" />
        <rect x="133" y="66" width="6" height="24" rx="2" fill="#475569" />
        <path d="M94 92V62h30l8 30z" fill="#FECACA" stroke="#B91C1C" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="98" y="88" width="54" height="26" rx="6" fill="#DC2626" />
        <Banh cx={102} cy={116} r={22} />
        <Banh cx={148} cy={123} r={14} />
        <Mam x={44} y={128} />
        <Mam x={62} y={140} />
        <Mam x={178} y={132} />
        <Nhan chu="農業" mau="#3F6212" />
    </>);
}

// Vật liệu: gáo rót kim loại nóng chảy vào khuôn
function VatLieu() {
    return (<>
        <Nen mau="#FEE2E2" />
        <path d="M30 30l34 24" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <g transform="rotate(30 82 64)">
            <path d="M56 46h52l-9 38H65z" fill="#64748B" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M61 53h42" stroke="#FB923C" strokeWidth="7" strokeLinecap="round" />
        </g>
        <path d="M105 79q13 12 10 40" fill="none" stroke="#F97316" strokeWidth="8" strokeLinecap="round" />
        <path d="M105 79q13 12 10 40" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        <rect x="84" y="119" width="62" height="28" rx="4" fill="#475569" />
        <ellipse cx="115" cy="120" rx="13" ry="4.5" fill="#F97316" />
        <path d="M96 108l-10-8M133 108l11-8M101 100l-5-10M130 98l6-11" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <BanhRang cx={171} cy={114} r={15} mau="#94A3B8" />
        <Nhan x={162} chu="素形材" mau="#B91C1C" />
    </>);
}

// Nhà hàng: tô mì nghi ngút khói + đũa
function NhaHang() {
    return (<>
        <Nen mau="#FFEDD5" />
        <path d="M80 72q-9-10 0-20t0-20M104 70q-9-10 0-20t0-20M128 72q-9-10 0-18" fill="none" stroke="#FDBA74" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="88" y="136" width="40" height="10" rx="4" fill="#991B1B" />
        <path d="M50 94h116c0 28-26 46-58 46S50 122 50 94z" fill="#DC2626" />
        <path d="M64 112q44 14 88 0" fill="none" stroke="#FECACA" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="108" cy="94" rx="58" ry="15" fill="#FEF3C7" stroke="#B91C1C" strokeWidth="3" />
        <path d="M68 94q8-8 16 0t16 0 16 0M78 100q8-8 16 0t16 0" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="64" y="84" width="14" height="14" rx="2" fill="#166534" transform="rotate(-14 71 91)" />
        <ellipse cx="134" cy="93" rx="11" ry="8" fill="white" />
        <circle cx="134" cy="93" r="4.5" fill="#F59E0B" />
        <path d="M176 54L102 92M184 66L110 99" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
        <Nhan x={170} y={31} chu="外食" mau="#C2410C" />
    </>);
}

// Điện tử: bo mạch + chip + mỏ hàn
function DienTu() {
    return (<>
        <Nen mau="#CCFBF1" />
        <rect x="46" y="58" width="122" height="86" rx="10" fill="#15803D" stroke="#14532D" strokeWidth="2.5" />
        <path d="M58 72h30v16h12M58 130h22v-18h22M156 74h-24v18h-6M156 132h-30v-16" fill="none" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {[[58, 72], [58, 130], [156, 74], [156, 132]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#FDE68A" />)}
        {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${95 + i * 9} 80v7M${95 + i * 9} 117v7`} stroke="#E2E8F0" strokeWidth="4" />
        ))}
        <rect x="90" y="86" width="40" height="32" rx="4" fill="#1F2937" />
        <circle cx="98" cy="94" r="2.5" fill="#94A3B8" />
        <circle cx="146" cy="103" r="9" fill="#3B82F6" />
        <rect x="57" y="94" width="20" height="9" rx="4" fill="#FBBF24" />
        <path d="M28 24l28 24" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
        <path d="M58 50l18 16" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
        <Sparkle x={80} y={68} s={9} fill="#F59E0B" />
        <Nhan chu="電子" mau="#0F766E" />
    </>);
}
const Sparkle = ({ x, y, s = 6, fill }) => <path d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill={fill} />;

// Máy công nghiệp: 2 bánh răng ăn khớp + cờ lê
function MayMoc() {
    return (<>
        <Nen mau="#E0E7FF" />
        <BanhRang cx={84} cy={100} r={31} mau="#6366F1" />
        <BanhRang cx={141} cy={123} r={20} mau="#F59E0B" lech={22} />
        <g transform="rotate(-38 148 68)">
            <rect x="116" y="63" width="54" height="11" rx="5.5" fill="#94A3B8" />
            <circle cx="174" cy="68.5" r="13" fill="#94A3B8" />
            <path d="M188 62h-13v13h13z" fill="#E0E7FF" />
        </g>
        <Nhan x={52} y={33} chu="機械" mau="#4338CA" />
    </>);
}

// Vệ sinh tòa nhà: tòa nhà kính + cây lau + xô
function VeSinh() {
    return (<>
        <Nen mau="#E0F2FE" />
        <rect x="104" y="48" width="70" height="94" rx="5" fill="white" stroke="#7DD3FC" strokeWidth="2.5" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}-${c}`} x={112 + c * 20} y={56 + r * 21} width="14" height="14" rx="3" fill={r === 1 && c === 1 ? '#38BDF8' : '#BAE6FD'} />
        )))}
        <path d="M134 87l8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M74 34L52 116" stroke="#A16207" strokeWidth="5.5" strokeLinecap="round" />
        <rect x="34" y="114" width="36" height="10" rx="5" fill="#0284C7" />
        <path d="M39 126l-3 14M48 126l-1 15M57 126l1 14M66 126l3 13" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 112a15 13 0 0 1 28 0" fill="none" stroke="#B45309" strokeWidth="2.5" />
        <path d="M73 113h34l-5 30H78z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="86" cy="105" r="5" fill="white" stroke="#7DD3FC" strokeWidth="1.8" />
        <circle cx="96" cy="97" r="3.5" fill="white" stroke="#7DD3FC" strokeWidth="1.8" />
        <Sparkle x={94} y={64} s={9} fill="#FBBF24" />
        <Nhan x={156} y={30} chu="清掃" mau="#0369A1" />
    </>);
}

// Khách sạn: tòa khách sạn + chuông quầy lễ tân
function KhachSan() {
    return (<>
        <Nen mau="#F3E8FF" />
        <rect x="42" y="52" width="72" height="92" fill="white" stroke="#A855F7" strokeWidth="2.5" />
        <path d="M34 54h88l-10-17H44z" fill="#7E22CE" />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}-${c}`} x={50 + c * 21} y={63 + r * 19} width="13" height="12" rx="2.5" fill={(r + c) % 2 ? '#FDE68A' : '#DDD6FE'} />
        )))}
        <rect x="68" y="120" width="20" height="24" rx="3" fill="#C084FC" />
        <rect x="110" y="120" width="74" height="24" rx="5" fill="#92400E" />
        <path d="M126 113a22 22 0 0 1 44 0z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="148" cy="87" r="5" fill="#B45309" />
        <rect x="121" y="112" width="54" height="8" rx="4" fill="#B45309" />
        <path d="M122 88l-7-7M174 88l7-7M148 76v-8" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <Nhan chu="宿泊" mau="#7E22CE" />
    </>);
}

// Ngư nghiệp: thuyền cá trên sóng + cá nhảy
function NguNghiep() {
    return (<>
        <Nen mau="#DBEAFE" />
        <path d="M76 102V46" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M78 47h28l-9 9 9 9H78z" fill="#EF4444" />
        <rect x="94" y="76" width="38" height="28" rx="4" fill="white" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="101" y="83" width="11" height="10" rx="2" fill="#93C5FD" />
        <rect x="116" y="83" width="10" height="10" rx="2" fill="#93C5FD" />
        <path d="M46 102h112l-16 30H64z" fill="#1D4ED8" />
        <path d="M52 112h100" stroke="white" strokeWidth="3.5" />
        <path d="M28 134q14-11 28 0t28 0 28 0 28 0 28 0 24 0" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
        <path d="M40 147q14-9 28 0t28 0 28 0 28 0 24 0" fill="none" stroke="#7DD3FC" strokeWidth="4" strokeLinecap="round" />
        <g transform="rotate(-24 170 78)">
            <ellipse cx="167" cy="78" rx="17" ry="10" fill="#F97316" />
            <path d="M182 78l12-10v20z" fill="#F97316" />
            <circle cx="158" cy="75" r="2.6" fill="#1A2A54" />
        </g>
        <Nhan x={46} chu="漁業" mau="#1D4ED8" />
    </>);
}

// Đóng tàu: vỏ tàu trên đà dưới cổng cẩu
function DongTau() {
    return (<>
        <Nen mau="#E2E8F0" />
        <path d="M38 42v100M177 42v100" stroke="#DC2626" strokeWidth="7" strokeLinecap="round" />
        <rect x="28" y="33" width="160" height="10" rx="4" fill="#DC2626" />
        <rect x="104" y="43" width="20" height="9" rx="2" fill="#475569" />
        <path d="M114 52v14" stroke="#475569" strokeWidth="2.5" />
        <rect x="98" y="66" width="32" height="11" rx="3" fill="#F59E0B" />
        <rect x="136" y="76" width="26" height="22" rx="3" fill="white" stroke="#1E3A8A" strokeWidth="2.5" />
        <path d="M143 84h.1M154 84h.1" stroke="#60A5FA" strokeWidth="5" strokeLinecap="round" />
        <path d="M48 96h122l-14 34H66z" fill="#1E40AF" />
        <path d="M60 118h101l-5 12H66z" fill="#B91C1C" />
        <path d="M76 107h.1M94 107h.1M112 107h.1M130 107h.1" stroke="white" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M76 131h14v11H76zM106 131h14v11h-14zM136 131h14v11h-14z" fill="#78350F" />
        <rect x="28" y="142" width="162" height="8" rx="4" fill="#64748B" />
        <Nhan x={68} y={63} chu="造船" mau="#1E40AF" />
    </>);
}

// Bảo dưỡng ô tô: xe trên cầu nâng + cờ lê
function OTo() {
    return (<>
        <Nen mau="#FEF9C3" />
        <path d="M40 60v84M178 60v84" stroke="#EAB308" strokeWidth="9" strokeLinecap="round" />
        <path d="M56 103V90q0-7 8-8l15-3 15-18q3-4 9-4h30q6 0 10 4l14 18 13 3q8 2 8 9v12z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M88 79l12-15h15v15zM121 64h11q4 0 7 3l10 12h-28z" fill="#DBEAFE" />
        <rect x="170" y="90" width="6" height="9" rx="2" fill="#FDE68A" />
        <Banh cx={81} cy={104} r={14} />
        <Banh cx={148} cy={104} r={14} />
        <rect x="40" y="117" width="138" height="8" rx="4" fill="#475569" />
        <g transform="rotate(-16 110 140)">
            <rect x="82" y="135" width="52" height="10" rx="5" fill="#94A3B8" />
            <circle cx="137" cy="140" r="11" fill="#94A3B8" />
            <path d="M150 134.5h-12v11h12z" fill="#FEF9C3" />
        </g>
        <Nhan x={110} y={34} chu="整備" mau="#A16207" />
    </>);
}

// Hàng không: máy bay cất cánh trên đường băng
function HangKhong() {
    const May = ({ x, y }) => (<path d={`M${x} ${y}a11 11 0 0 1 11-9 14 14 0 0 1 25 2 9 9 0 0 1 2 18H${x + 3}a7 7 0 0 1-3-11z`} fill="white" />);
    return (<>
        <Nen mau="#E0F2FE" />
        <May x={34} y={42} />
        <May x={150} y={112} />
        <g transform="rotate(-13 108 88)">
            <path d="M54 80L42 50h15l23 28z" fill="#0EA5E9" />
            <path d="M44 90q0-11 15-12h88q23 2 31 12-8 10-31 12H59q-15-1-15-12z" fill="white" stroke="#0369A1" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M96 94l-24 36h17l42-35z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
            <path d="M80 87h.1M94 87h.1M108 87h.1M122 87h.1M136 87h.1" stroke="#0369A1" strokeWidth="6" strokeLinecap="round" />
            <path d="M155 82q10 1 15 6h-17z" fill="#0369A1" />
        </g>
        <rect x="34" y="141" width="150" height="9" rx="4.5" fill="#475569" />
        <path d="M50 145.5h16M86 145.5h16M122 145.5h16M158 145.5h14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <Nhan chu="航空" mau="#0369A1" />
    </>);
}

export const TOKUTEI_ARTS = {
    tokuteixaydung: XayDung,
    tokuteiholy: HoLy,
    tokuteinongnghiep: NongNghiep,
    tokuteivatlieu: VatLieu,
    tokuteinhahang: NhaHang,
    tokuteidientu: DienTu,
    tokuteimaymoc: MayMoc,
    tokuteivesinh: VeSinh,
    tokuteikhachsan: KhachSan,
    tokuteingunghiep: NguNghiep,
    tokuteidongtau: DongTau,
    tokuteioto: OTo,
    tokuteihangkhong: HangKhong,
};
