/* eslint no-bitwise: ["error", { "allow": ["&"] }] */
import queryString from 'query-string';
import { weapi } from '../../modules/crypto';

function requestAPI(url, data) {
  return fetch(url, {
    method: 'POST',
    headers: {
      referer: 'https://music.163.com/',
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent':
        'Mozilla/5.0 (Linux; U; Android 8.1.0; zh-cn; BLA-AL00 Build/HUAWEIBLA-AL00) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/57.0.2987.132 MQQBrowser/8.9 Mobile Safari/537.36',
    },
    body: queryString.stringify(weapi(data)),
  })
    .then((response) => {
      return response.json();
    })
    .catch(() => {
      // console.error(error);
    });
}
function getSmallImageUrl(url) {
  return `${url}?param=140y140`;
}
function showPlaylist(offset) {
  const query = {
    offset,
  };
  const data = {
    cat: query.cat || '全部',
    order: query.order || 'hot', // hot,new
    limit: query.limit || 30,
    offset: query.offset || 0,
    total: true,
  };

  const url = 'https://music.163.com/weapi/playlist/list';

  return requestAPI(url, data)
    .then((r) => {
      const playlists = r.playlists.map((item) => ({
        cover_img_url: getSmallImageUrl(item.coverImgUrl),
        title: item.name,
        id: `neplaylist_${item.id}`,
        source_url: `http://music.163.com/#/playlist?id=${item.id}`,
      }));

      return { result: playlists };
    })
    .catch(() => {
      // console.error(error);
    });
}
function getNEScore(song) {
  if (!song) return 0;
  const privilege = song.privilege;

  if (song.program) return 0;

  if (privilege) {
    if (privilege.st != null && privilege.st < 0) {
      return 100;
    }
    if (
      privilege.fee > 0 &&
      privilege.fee !== 8 &&
      privilege.payed === 0 &&
      privilege.pl <= 0
    )
      return 10;
    if (privilege.fee === 16 || (privilege.fee === 4 && privilege.flag & 2048))
      return 11;
    if (
      (privilege.fee === 0 || privilege.payed) &&
      privilege.pl > 0 &&
      privilege.dl === 0
    )
      return 1e3;
    if (privilege.pl === 0 && privilege.dl === 0) return 100;

    return 0;
  }

  if (song.status >= 0) return 0;
  if (song.fee > 0) return 10;

  return 100;
}

function isPlayable(song) {
  return getNEScore(song) < 100;
}

function convert(allowAll) {
  return (songInfo) => {
    if (!songInfo || !songInfo.id || !songInfo.name) {
      console.warn('[Netease] Invalid song info:', songInfo);
      return null;
    }
    const artist = songInfo.ar && songInfo.ar[0] ? songInfo.ar[0] : { name: '未知', id: 0 };
    const album = songInfo.al ? songInfo.al : { name: '未知', id: 0, picUrl: '' };
    return {
      id: `netrack_${songInfo.id}`,
      title: songInfo.name,
      artist: artist.name,
      artist_id: `neartist_${artist.id}`,
      album: album.name,
      album_id: `nealbum_${album.id}`,
      source: 'netease',
      source_url: `http://music.163.com/#/song?id=${songInfo.id}`,
      img_url: album.picUrl,
      url: `netrack_${songInfo.id}`,
      disabled: allowAll ? false : !isPlayable(songInfo),
    };
  };
}

function getPlaylist(playlistId) {
  const listId = playlistId.split('_').pop();
  const data = {
    id: listId,
    offset: 0,
    total: true,
    limit: 1000,
    n: 1000,
    csrf_token: '',
  };

  const playlist_url = 'http://music.163.com/weapi/v3/playlist/detail';
  const tracks_url = 'https://music.163.com/weapi/v3/song/detail';

  return requestAPI(playlist_url, data).then((resData) => {
    const info = {
      id: `neplaylist_${listId}`,
      cover_img_url: getSmallImageUrl(resData.playlist.coverImgUrl),
      title: resData.playlist.name,
      source_url: `http://music.163.com/#/playlist?id=${listId}`,
    };

    // request all tracks to fetch song info
    // Code reference from listen1_chrome_extension
    const track_ids = resData.playlist.trackIds.map((i) => i.id);
    const data = {
      c: '[' + track_ids.map((id) => '{"id":' + id + '}').join(',') + ']',
      ids: '[' + track_ids.join(',') + ']',
    };

    return requestAPI(tracks_url, data).then((response) => {
      const tracks = response.songs.map(convert(true));
      return { info, tracks };
    });
  });
}

function bootstrapTrack(trackId) {
  const url =
    'http://music.163.com/weapi/song/enhance/player/url/v1?csrf_token=';

  const songId = trackId.slice('netrack_'.length);

  const data = {
    ids: [songId],
    level: 'standard',
    encodeType: 'aac',
    csrf_token: '',
  };

  return requestAPI(url, data).then((resData) => {
    const { url: songUrl } = resData.data[0];

    if (songUrl === null) {
      return '';
    }

    return songUrl;
  });
}

function search(keyword, page) {
  const url = 'https://music.163.com/api/search/pc';
  const offset = (page - 1) * 20;
  const data = {
    s: keyword,
    offset: offset.toString(),
    limit: '20',
    type: '1',
  };

  console.log('[Netease Search] URL:', url);
  console.log('[Netease Search] Data:', data);

  return fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'user-agent':
        'Mozilla/5.0 (Linux; U; Android 8.1.0; zh-cn; BLA-AL00 Build/HUAWEIBLA-AL00) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/57.0.2987.132 MQQBrowser/8.9 Mobile Safari/537.36',
      'referer': 'https://music.163.com/',
      'origin': 'https://music.163.com',
    },
    body: queryString.stringify(data),
  })
    .then((response) => {
      console.log('[Netease Search] Response status:', response.status);
      return response.json();
    })
    .then((resData) => {
      console.log('[Netease Search] Response data:', JSON.stringify(resData).substring(0, 500));
      if (resData && resData.result && resData.result.songs) {
        const tracks = resData.result.songs.map(convert(false)).filter(Boolean);
        return {
          result: tracks,
          total: resData.result.songCount || 0,
        };
      }
      console.warn('[Netease Search] No songs found or invalid response');
      return { result: [], total: 0 };
    })
    .catch((error) => {
      console.error('[Netease Search] Error:', error);
      return { result: [], total: 0 };
    });
}

// static lyric(url) {
//   const track_id = getParameterByName('track_id', url).split('_').pop();
//   // use chrome extension to modify referer.
//   const target_url = 'https://music.163.com/weapi/song/lyric?csrf_token=';
//   const csrf = '';
//   const d = {
//     id: track_id,
//     lv: -1,
//     tv: -1,
//     csrf_token: csrf,
//   };
//   const data = this.weapi(d);
//   return {
//     success: (fn) => {
//       axios.post(target_url, new URLSearchParams(data)).then((response) => {
//         const { data: res_data } = response;
//         let lrc = '';
//         let tlrc = '';
//         if (res_data.lrc != null) {
//           lrc = res_data.lrc.lyric;
//         }
//         if (res_data.tlyric != null && res_data.tlyric.lyric != null) {
//           // eslint-disable-next-line no-control-regex
//           tlrc = res_data.tlyric.lyric.replace(/(|\\)/g, '');
//           tlrc = tlrc.replace(/[\u2005]+/g, ' ');
//         }
//         return fn({
//           lyric: lrc,
//           tlyric: tlrc,
//         });
//       });
//     },
//   };
// }

function parseUrl(url) {
  let result = null;

  const r = /\/\/music\.163\.com\/playlist\/([0-9]+)/g.exec(url);

  if (r !== null) {
    return {
      type: 'playlist',
      id: `neplaylist_${r[1]}`,
    };
  }

  if (
    url.search('//music.163.com/#/m/playlist') !== -1 ||
    url.search('//music.163.com/#/playlist') !== -1 ||
    url.search('//music.163.com/playlist') !== -1 ||
    url.search('//music.163.com/#/my/m/music/playlist') !== -1
  ) {
    const parsed = queryString.parseUrl(url);

    result = {
      type: 'playlist',
      id: `neplaylist_${parsed.query.id}`,
    };
  }

  return result;
}

const meta = { name: '网易', platformId: 'ne', enName: 'netease' };

export default {
  meta,
  showPlaylist,
  getPlaylist,
  bootstrapTrack,
  search,
  parseUrl,
};
