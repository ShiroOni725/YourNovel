export const INITIAL_USERS = [
    { id: 1, username: "ArkaSenja", email: "arka@novel.com", role: "author", bio: "Penjelajah kata yang mencari kebenaran di balik fiksi fantasi." },
    { id: 2, username: "LunaMembaca", email: "luna@novel.com", role: "reader", bio: "Pecandu aroma buku dan senja." }
];
export const INITIAL_NOVELS = [
    {
        id: 1,
        title: "Sang Penjaga Negeri Awan",
        author_id: 1,
        author_name: "ArkaSenja",
        genre: "Fantasi",
        description: "Di atas langit yang tak terjangkau, terdapat sebuah peradaban yang mengatur jalannya waktu. Namun, ketika sang waktu mulai melambat, seorang pemuda dari bumi harus mendaki puncak tertinggi untuk menyelamatkan realitas.",
        cover: "https://picsum.photos/seed/nebula/800/1200",
        status: "published",
        views: 0,
        likes: 0,
        rating: 0,
        created_at: "2026-04-01T00:00:00Z",
        seriesId: 1,
        seriesOrder: 1,
        region: 'Asia',
        chapters: [
            {
                id: 101,
                novel_id: 1,
                title: "Puncak Kesunyian",
                order: 1,
                views: 0,
                created_at: "2026-04-01T00:00:00Z",
                content: `Dingin yang menusuk tulang tak lagi terasa bagi Arka. Di hadapannya, gerbang raksasa yang terbuat dari kristal cair berdiri kokoh di balik kabut abadi. Inilah batas antara dunia manusia dan Negeri Awan.\n\n"Berhenti, wahai manusia fana," suara itu menggelegar tanpa wujud. Arka mengepalkan tangannya. Ia tak datang untuk meminta izin, ia datang untuk menagih janji yang terkubur seribu tahun silam.`
            },
            {
                id: 102,
                novel_id: 1,
                title: "Perjanjian Cahaya",
                order: 2,
                views: 0,
                created_at: "2026-04-02T00:00:00Z",
                content: `Nenek Widya memandang Arka dengan tatapan yang sulit diartikan. "Kau membawa liontin itu," bisiknya. Cahaya keemasan mulai merembes dari saku Arka. Harapan yang sempat hilang kini kembali berpijar di tengah kegelapan yang kian mendekat.`
            }
        ]
    },
    {
        id: 2,
        title: "Elegi di Kota Tua",
        author_id: 1,
        author_name: "ArkaSenja",
        genre: "Romansa",
        description: "Di antara lorong-lorong sempit Batavia yang menyimpan sejarah, dua jiwa yang terpisah oleh zaman dipertemukan kembali dalam sebuah surat yang tak pernah terkirim.",
        cover: "https://picsum.photos/seed/batavia/800/1200",
        status: "published",
        views: 0,
        likes: 0,
        rating: 0,
        created_at: "2026-03-15T00:00:00Z",
        seriesId: 1,
        seriesOrder: 2,
        region: 'Asia',
        chapters: [
            {
                id: 201,
                novel_id: 2,
                title: "Fragmen Memori",
                order: 1,
                views: 0,
                created_at: "2026-03-15T00:00:00Z",
                content: "Hujan mengguyur Kota Tua dengan keheningan yang menyesakkan. Di pojok kafe tua, Laras menemukan sebuah amplop usang yang tersegel lilin merah..."
            }
        ]
    },
    {
        id: 3,
        title: "Paradoks Ruang Hampa",
        author_id: 2,
        author_name: "LunaMembaca",
        genre: "Sci-Fi",
        description: "Tahun 2145. Oksigen adalah komoditas termahal. Di stasiun luar angkasa 'Horizon', seorang teknisi menemukan bahwa stasiun tersebut sebenarnya tidak pernah meninggalkan atmosfer bumi.",
        cover: "https://picsum.photos/seed/space/800/1200",
        status: "published",
        views: 0,
        likes: 0,
        rating: 0,
        created_at: "2026-04-05T00:00:00Z",
        region: 'Global',
        chapters: [
            {
                id: 301,
                novel_id: 3,
                title: "Kebohongan Terbesar",
                order: 1,
                views: 0,
                created_at: "2026-04-05T00:00:00Z",
                content: "Angka di monitor menunjukkan koordinat yang mustahil. Jika kita benar-benar di orbit Mars, kenapa gravitasi terasa begitu sempurna?"
            }
        ]
    }
];
export const INITIAL_SERIES = [
    {
        id: 1,
        name: "Saga Negeri Awan",
        description: "Kisah epik tentang perjuangan manusia melawan takdir di dunia yang terbagi antara bumi dan langit.",
        authorId: 1,
        universeId: 1
    }
];
export const INITIAL_UNIVERSES = [
    {
        id: 1,
        name: "Nusantara Lore",
        description: "Alam semesta fiksi yang terinspirasi dari mitologi dan sejarah nusantara, tempat di mana keajaiban dan realitas bersinggungan.",
        authorId: 1
    }
];
