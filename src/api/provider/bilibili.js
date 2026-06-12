import axios from 'axios';

let wbi_key = null;

function getParameterByName(name, url) {
  name = name.replace(/[\[\]]/g, '\\$&');
  const regex = new RegExp(`[?&]${name}(=([^&#]*)|&|#|$)`);
  const results = regex.exec(url);
  if (!results) return null;
  if (!results[2]) return '';
  return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

// 生成随机 UUID
function generateUUID() {
  const hex = '0123456789ABCDEF';
  let uuid = '';
  for (let i = 0; i < 8; i++) uuid += hex[Math.floor(Math.random() * 16)];
  uuid += '-';
  for (let i = 0; i < 4; i++) uuid += hex[Math.floor(Math.random() * 16)];
  uuid += '-';
  for (let i = 0; i < 4; i++) uuid += hex[Math.floor(Math.random() * 16)];
  uuid += '-';
  for (let i = 0; i < 4; i++) uuid += hex[Math.floor(Math.random() * 16)];
  uuid += '-';
  for (let i = 0; i < 12; i++) uuid += hex[Math.floor(Math.random() * 16)];
  uuid += 'infoc';
  return uuid;
}

// 生成随机的 buvid3
function generateBuvid3() {
  const hex = '0123456789ABCDEF';
  let str = 'AE';
  for (let i = 0; i < 8; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 12; i++) str += hex[Math.floor(Math.random() * 16)];
  str += 'infoc';
  return str;
}

// 生成随机的 buvid4
function generateBuvid4() {
  const hex = '0123456789ABCDEF';
  let str = '';
  for (let i = 0; i < 8; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 4; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  for (let i = 0; i < 12; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '-';
  str += '026061010-61jo2CZCqQ2O0NSuGbC6+Q==';
  return str;
}

// 生成随机的 b_lsid
function generateBLsid() {
  const hex = '0123456789ABCDEF';
  let str = '';
  for (let i = 0; i < 8; i++) str += hex[Math.floor(Math.random() * 16)];
  str += '_';
  for (let i = 0; i < 12; i++) str += hex[Math.floor(Math.random() * 16)];
  return str.toUpperCase();
}

// 生成随机的 rpdid
function generateRpdid() {
  const chars = "(|)RYk|uYm0J'u~)u|Y||u";
  let str = '|(';
  for (let i = 0; i < 3; i++) str += chars[Math.floor(Math.random() * chars.length)];
  str += '|';
  for (let i = 0; i < 5; i++) str += chars[Math.floor(Math.random() * chars.length)];
  str += "'";
  for (let i = 0; i < 3; i++) str += chars[Math.floor(Math.random() * chars.length)];
  str += '|';
  for (let i = 0; i < 4; i++) str += chars[Math.floor(Math.random() * chars.length)];
  str += '|';
  return str;
}

// 生成 buvid_fp
function generateBuvidFp() {
  const hex = '0123456789abcdef';
  let str = '';
  for (let i = 0; i < 12; i++) str += hex[Math.floor(Math.random() * 16)];
  str += hex[Math.floor(Math.random() * 16)];
  for (let i = 0; i < 12; i++) str += hex[Math.floor(Math.random() * 16)];
  return str;
}

// 生成搜索请求的 cookies
function generateSearchCookies() {
  return `buvid3=${generateBuvid3()}; b_nut=${Date.now().toString().slice(0, 10)}; buvid4=${generateBuvid4()}; bili_ticket=eyJhbGciOiJIUzI1NiIsImtpZCI6InMwMyIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3ODEzMTk0MjEsImlhdCI6MTc4MTA2MDE2MSwicGx0IjotMX0.2XJWfY-ZA2UJBaD4pzpbhqEH7jPAs4bvsbGXoI_hnT4; bili_ticket_expires=1781319361; rpdid=${generateRpdid()}; _uuid=${generateUUID()}; CURRENT_FNVAL=4048; CURRENT_QUALITY=0; theme-tip-show=SHOWED; buvid_fp=${generateBuvidFp()}; b_lsid=${generateBLsid()}; bsource=search_baidu; sid=${Math.random().toString(36).substring(2, 10)}`;
}

// 生成搜索请求的 headers
function getSearchHeaders() {
  return {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://search.bilibili.com/',
    'Origin': 'https://search.bilibili.com',
    'Cookie': generateSearchCookies(),
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
  };
}

// 清理 B 站搜索高亮的 HTML 标签（如 <em class="keyword">...</em>）
function cleanBilibiliTitle(value) {
  if (!value) return '';
  // 1. 移除 <em class="keyword">...</em> 高亮标签，保留内容
  let result = value.replace(/<em[^>]*>(.*?)<\/em>/g, '$1');
  // 2. 移除其他 HTML 标签
  result = result.replace(/<[^>]+>/g, '');
  // 3. 解码 HTML 实体
  const entities = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
    '&#x60;': '`',
    '&nbsp;': ' ',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
  };
  result = result.replace(/&[#\w]+;/g, (match) => entities[match] || match);
  return result.trim();
}

// eslint-disable-next-line no-unused-vars
/* global cookieSet cookieGet */
// eslint-disable-next-line no-unused-vars
class bilibili {
  static cleanBilibiliTitle(value) {
    return cleanBilibiliTitle(value);
  }

  static fetch_wbi_key() {
    return axios({
      url: 'https://api.bilibili.com/x/web-interface/nav',
      method: 'get',
      responseType: 'json',
    }).then((resp) => {
      const json_content = resp.data;
      const { img_url } = json_content.data.wbi_img;
      const { sub_url } = json_content.data.wbi_img;
      return {
        img_key: img_url.slice(
          img_url.lastIndexOf('/') + 1,
          img_url.lastIndexOf('.')
        ),
        sub_key: sub_url.slice(
          sub_url.lastIndexOf('/') + 1,
          sub_url.lastIndexOf('.')
        ),
      };
    });
  }

  static clear_wbi_key() {
    wbi_key = null;
  }

  static get_wbi_key() {
    if (wbi_key) {
      return Promise.resolve(wbi_key);
    }
    return bilibili.fetch_wbi_key().then((key) => {
      wbi_key = key;
      return key;
    });
  }

  static enc_wbi(params) {
    return bilibili.get_wbi_key().then(({ img_key, sub_key }) => {
      const mixinKeyEncTab = [
        46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5,
        49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24,
        55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63,
        57, 62, 11, 36, 20, 34, 44, 52,
      ];

      // 对 imgKey 和 subKey 进行字符顺序打乱编码
      function get_mixin_key(original) {
        let temp = '';
        mixinKeyEncTab.forEach((n) => {
          temp += original[n];
        });
        return temp.slice(0, 32);
      }

      const mixin_key = get_mixin_key(img_key + sub_key);
      const curr_time = Math.round(Date.now() / 1000);
      const chr_filter = /[!'()*]/g;
      const query = [];
      Object.assign(params, { wts: curr_time }); // 添加 wts 字段
      // 按照 key 重排参数
      Object.keys(params)
        .sort()
        .forEach((key) => {
          query.push(
            `${encodeURIComponent(key)}=${encodeURIComponent(
              // 过滤 value 中的 "!'()*" 字符
              params[key].toString().replace(chr_filter, '')
            )}`
          );
        });
      const query_string = query.join('&');
      const wbi_sign = window.forge.md5
        .create()
        .update(window.forge.util.encodeUtf8(query_string + mixin_key))
        .digest()
        .toHex();
      return `${query_string}&w_rid=${wbi_sign}`;
    });
  }

  static wrap_wbi_request(url, params) {
    return bilibili
      .enc_wbi(params)
      .then((query_string) => {
        const target_url = `${url}?${query_string}`;
        return axios.get(target_url);
      })
      .catch(() => {
        // 失败时进行一次清空 wbi_key 后的重试，避免因为 wbi_key 过期导致的错误
        bilibili.clear_wbi_key();
        return bilibili
          .enc_wbi(params)
          .then((query_string) => {
            const target_url = `${url}?${query_string}`;
            return axios.get(target_url);
          })
          .catch(() => undefined);
      });
  }

  static bi_convert_song(song_info) {
    const track = {
      id: `bitrack_${song_info.id}`,
      title: song_info.title,
      artist: song_info.uname,
      artist_id: `biartist_${song_info.uid}`,
      source: 'bilibili',
      source_url: `https://www.bilibili.com/audio/au${song_info.id}`,
      img_url: song_info.cover,
      // url: song_info.id,
      lyric_url: song_info.lyric,
    };
    return track;
  }

  static bi_convert_song2(song_info) {
    let imgUrl = song_info.pic;
    if (imgUrl && imgUrl.startsWith('//')) {
      imgUrl = `https:${imgUrl}`;
    }
    const track = {
      id: `bitrack_v_${song_info.bvid}`,
      title: cleanBilibiliTitle(song_info.title),
      artist: cleanBilibiliTitle(song_info.author),
      artist_id: `biartist_v_${song_info.mid}`,
      source: 'bilibili',
      source_url: `https://www.bilibili.com/${song_info.bvid}`,
      img_url: imgUrl,
    };
    return track;
  }

  static show_playlist(offset) {
    const page = offset / 20 + 1;
    const target_url = `https://www.bilibili.com/audio/music-service-c/web/menu/hit?ps=20&pn=${page}`;
    return axios.get(target_url).then((response) => {
      const { data } = response.data.data;
      const result = data.map((item) => ({
        cover_img_url: item.cover,
        title: item.title,
        id: `biplaylist_${item.menuId}`,
        source_url: `https://www.bilibili.com/audio/am${item.menuId}`,
      }));
      return { result };
    }).catch(() => {
      return { result: [] };
    });
  }

  static bi_get_playlist(playlistId) {
    const list_id = playlistId.split('_').pop();
    const target_url = `https://www.bilibili.com/audio/music-service-c/web/menu/info?sid=${list_id}`;
    return axios.get(target_url).then((response) => {
      const { data } = response.data;
      const info = {
        cover_img_url: data.cover,
        title: data.title,
        id: `biplaylist_${list_id}`,
        source_url: `https://www.bilibili.com/audio/am${list_id}`,
      };
      const target = `https://www.bilibili.com/audio/music-service-c/web/song/of-menu?pn=1&ps=100&sid=${list_id}`;
      return axios.get(target).then((res) => {
        const tracks = res.data.data.data.map((item) =>
          this.bi_convert_song(item)
        );
        return {
          info,
          tracks,
        };
      });
    }).catch(() => {
      return { info: {}, tracks: [] };
    });
  }

  // eslint-disable-next-line no-unused-vars
  static bi_album(playlistId) {
    return Promise.resolve({ tracks: [], info: {} });
  }

  static bi_track(playlistId) {
    const track_id = playlistId.split('_').pop();
    const target_url = `https://api.bilibili.com/x/web-interface/view?bvid=${track_id}`;
    return axios.get(target_url).then((response) => {
      const info = {
        cover_img_url: response.data.data.pic,
        title: response.data.data.title,
        id: `bitrack_v_${track_id}`,
        source_url: `https://www.bilibili.com/${track_id}`,
      };
      const author = response.data.data.owner;
      const default_img = response.data.data.pic;
      const tracks = response.data.data.pages.map((item) =>
        this.bi_convert_song3(item, track_id, author, default_img)
      );
      return {
        tracks,
        info,
      };
    }).catch(() => {
      return { tracks: [], info: {} };
    });
  }

  static bi_convert_song3(song_info, bvid, author, default_img) {
    let imgUrl = song_info.first_frame;
    if (imgUrl === undefined) {
      imgUrl = default_img;
    } else if (imgUrl && imgUrl.startsWith('//')) {
      imgUrl = `https:${imgUrl}`;
    }
    const track = {
      id: `bitrack_v_${bvid}-${song_info.cid}`,
      title: cleanBilibiliTitle(song_info.part),
      artist: cleanBilibiliTitle(author.name),
      artist_id: `biartist_v_${author.mid}`,
      source: 'bilibili',
      source_url: `https://www.bilibili.com/${bvid}/?p=${song_info.page}`,
      img_url: imgUrl,
    };
    return track;
  }

  static bi_artist(playlistId) {
    const artist_id = playlistId.split('_').pop();

    return bilibili
      .wrap_wbi_request('https://api.bilibili.com/x/space/wbi/acc/info', {
        mid: artist_id,
      })
      .then((response) => {
        const info = {
          cover_img_url: response.data.data.face,
          title: response.data.data.name,
          id: `biartist_${artist_id}`,
          source_url: `https://space.bilibili.com/${artist_id}/#/audio`,
        };
        if (playlistId.split('_').length === 3) {
          return bilibili
            .wrap_wbi_request(
              'https://api.bilibili.com/x/space/wbi/arc/search',
              {
                mid: artist_id,
                pn: 1,
                ps: 25,
                order: 'click',
                index: 1,
              }
            )
            .then((res) => {
              const tracks = res.data.data.list.vlist.map((item) =>
                this.bi_convert_song2(item)
              );
              return {
                tracks,
                info,
              };
            });
        }
        const target_url = `https://api.bilibili.com/audio/music-service-c/web/song/upper?pn=1&ps=0&order=2&uid=${artist_id}`;
        return axios.get(target_url).then((res) => {
          const tracks = res.data.data.data.map((item) =>
            this.bi_convert_song(item)
          );
          return {
            tracks,
            info,
          };
        });
      }).catch(() => {
        return { tracks: [], info: {} };
      });
  }

  static parse_url(url) {
    let result = null;
    const match = /\/\/www.bilibili.com\/audio\/am([0-9]+)/.exec(url);
    if (match != null) {
      const playlist_id = match[1];
      result = {
        type: 'playlist',
        id: `biplaylist_${playlist_id}`,
      };
    }
    return Promise.resolve(result);
  }

  static bootstrap_track(trackId) {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://www.bilibili.com/',
      'Origin': 'https://www.bilibili.com',
      'Accept': 'audio/webm,audio/ogg,audio/wav,audio/*;q=0.9,application/ogg;q=0.7,video/*;q=0.6,*/*;q=0.5',
    };

    if (trackId.startsWith('bitrack_v_')) {
      let bvid = trackId.slice('bitrack_v_'.length);
      const trackIdCheck = trackId.split('-');
      if (trackIdCheck.length > 1) {
        bvid = trackIdCheck[0].slice('bitrack_v_'.length);
      }
      const target_url = `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`;
      return axios.get(target_url, { headers }).then((response) => {
        let { cid } = response.data.data.pages[0];
        if (trackIdCheck.length > 1) {
          [, cid] = trackIdCheck;
        }
        // 使用 fnval=1 获取 mp4 格式（iOS 原生播放器更兼容）
        const target_url2 = `https://api.bilibili.com/x/player/playurl?fnval=1&fnver=0&fourk=1&bvid=${bvid}&cid=${cid}&qn=80`;
        return axios.get(target_url2, { headers }).then((response2) => {
          console.log('[Bilibili] playurl response:', JSON.stringify(response2.data).substring(0, 500));
          if (response2.data.data && response2.data.data.durl && response2.data.data.durl.length > 0) {
            const audioUrl = response2.data.data.durl[0].url;
            console.log('[Bilibili] Got audio URL:', audioUrl);
            return {
              url: audioUrl,
              type: 'mp4',
              headers: headers,
            };
          }
          // 降级方案：尝试 dash 格式
          if (response2.data.data && response2.data.data.dash && response2.data.data.dash.audio && response2.data.data.dash.audio.length > 0) {
            const audioInfo = response2.data.data.dash.audio[0];
            console.log('[Bilibili] Fallback to dash:', audioInfo.baseUrl);
            return {
              url: audioInfo.baseUrl,
              type: 'm4a',
              headers: headers,
            };
          }
          return { url: '', type: 'mp4', headers: headers };
        });
      }).catch((err) => {
        console.error('[Bilibili] bootstrap_track error:', err);
        return { url: '', type: 'mp4', headers: headers };
      });
    }
    const song_id = trackId.slice('bitrack_'.length);
    const target_url = `https://www.bilibili.com/audio/music-service-c/web/url?sid=${song_id}`;
    return axios.get(target_url, { headers }).then((response) => {
      const { data } = response;
      console.log('[Bilibili] audio url response:', JSON.stringify(data).substring(0, 500));
      if (data.code === 0 && data.data.cdns && data.data.cdns.length > 0) {
        return {
          url: data.data.cdns[0],
          type: 'm4a',
          headers: headers,
        };
      }
      return { url: '', type: 'm4a', headers: headers };
    }).catch((err) => {
      console.error('[Bilibili] audio url error:', err);
      return { url: '', type: 'm4a', headers: headers };
    });
  }

  static search(keyword, page) {
    const target_url = `https://api.bilibili.com/x/web-interface/search/type?__refresh__=true&_extra=&context=&page=${page}&page_size=42&platform=pc&highlight=1&single_column=0&keyword=${encodeURIComponent(
      keyword
    )}&category_id=&search_type=video&dynamic_offset=0&preload=true&com2co=true`;

    const headers = getSearchHeaders();

    return axios.get(target_url, { headers }).then((response) => {
      const result = response.data.data.result.map((song) =>
        bilibili.bi_convert_song2(song)
      );
      const total = response.data.data.numResults;
      return {
        result,
        total,
      };
    }).catch((error) => {
      console.error('[Bilibili Search] Error:', error);
      return { result: [], total: 0 };
    });
  }

  static lyric() {
    return {
      success: (fn) => {
        fn({
          lyric: '',
        });
      },
    };
  }

  static get_playlist(playlistId) {
    const list_id = playlistId.split('_')[0];
    switch (list_id) {
      case 'biplaylist':
        return bilibili.bi_get_playlist(playlistId);
      case 'bialbum':
        return bilibili.bi_album(playlistId);
      case 'biartist':
        return bilibili.bi_artist(playlistId);
      case 'bitrack':
        return bilibili.bi_track(playlistId);
      default:
        return Promise.resolve({ info: {}, tracks: [] });
    }
  }

  static get_playlist_filters() {
    return {
      success: (fn) => fn({ recommend: [], all: [] }),
    };
  }

  static get_user() {
    return {
      success: (fn) => fn({ status: 'fail', data: {} }),
    };
  }

  static get_login_url() {
    return `https://www.bilibili.com`;
  }

  static logout() { }
}

const meta = { name: '哔哩哔哩', platformId: 'bi', enName: 'bilibili' };

export default {
  meta,
  showPlaylist: bilibili.show_playlist,
  getPlaylist: bilibili.get_playlist,
  bootstrapTrack: bilibili.bootstrap_track,
  search: bilibili.search,
  parseUrl: bilibili.parse_url,
};
