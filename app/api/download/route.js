import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || !url.includes('tiktok.com')) {
      return NextResponse.json(
        { success: false, error: 'Masukkan URL video TikTok yang valid.' },
        { status: 400 }
      );
    }

    console.log('Memproses URL TikTok:', url);

    // Memanggil API TikWM
    const res = await fetch(
      `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`
    );
    const data = await res.json();

    if (data && data.code === 0 && data.data) {
      const isImagePost =
        Array.isArray(data.data.images) && data.data.images.length > 0;
      const hdUrl = data.data.hdplay || data.data.play;
      const sdUrl = data.data.play || data.data.wmplay || hdUrl;
      const audioUrl =
        data.data.music ||
        (data.data.music_info ? data.data.music_info.play : null);

      return NextResponse.json({
        success: true,
        data: {
          platform: 'TikTok',
          type: isImagePost ? 'images' : 'video',
          title:
            data.data.title || (isImagePost ? 'Foto TikTok' : 'Video TikTok'),
          thumbnail:
            data.data.cover || (isImagePost ? data.data.images[0] : null),
          hd: hdUrl,
          sd: sdUrl,
          audio: audioUrl,
          images: data.data.images || [],
          author: {
            nickname: data.data.author?.nickname || 'Pengguna TikTok',
            username: data.data.author?.unique_id || '',
            avatar: data.data.author?.avatar || null,
          },
          stats: {
            likes: data.data.digg_count ?? 0,
            comments: data.data.comment_count ?? 0,
            shares: data.data.share_count ?? 0,
            views: data.data.play_count ?? 0,
          },
        },
      });
    } else {
      const errorMsg =
        data && data.msg
          ? data.msg
          : 'Gagal ekstrak! Pastikan link video valid dan bukan akun private.';
      return NextResponse.json(
        { success: false, error: errorMsg },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('API Error Backend:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan pada mesin server.' },
      { status: 500 }
    );
  }
}
