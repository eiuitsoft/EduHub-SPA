
export const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

export function decodeJwtResponse<T = any>(token: string): T | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

export function cloneData<T>(data: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(data);
  }
  // Fallback cho trình duyệt quá cũ
  return JSON.parse(JSON.stringify(data));
}

export function blobToFile(theBlob: Blob, fileName: string): File {
  return new File([theBlob], fileName, {
    type: theBlob.type,
    lastModified: Date.now()
  });
}

export function isSupportedFileExtension(
  extensionOrFileName: string,
  fileTypes: 'image' | 'pdf' | 'excel' | 'word' | string[] = 'excel'
): boolean {
  if (!extensionOrFileName) return false;

  const supportedExtensions: Record<
    'image' | 'pdf' | 'excel' | 'word',
    string[]
  > = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'bmp'],
    pdf: ['pdf'],
    excel: ['xls', 'xlsx'],
    word: ['doc', 'docx', 'rtf']
  };

  // Trích xuất phần mở rộng (extension) nếu tham số là tên file đầy đủ và bỏ dấu chấm đầu
  const cleanName = extensionOrFileName.trim().toLowerCase();
  const lastDotIdx = cleanName.lastIndexOf('.');
  const ext = (
    lastDotIdx !== -1 ? cleanName.substring(lastDotIdx + 1) : cleanName
  ).trim();

  if (typeof fileTypes === 'string' && fileTypes.includes(',')) {
    fileTypes = fileTypes.split(',').map((x) => x.trim());
  }

  if (Array.isArray(fileTypes)) {
    const allExts = new Set<string>();
    fileTypes.forEach((type) => {
      const cleanType = type.startsWith('.')
        ? type.substring(1).toLowerCase()
        : type.toLowerCase();
      if (cleanType in supportedExtensions) {
        supportedExtensions[
          cleanType as keyof typeof supportedExtensions
        ].forEach((e) => allExts.add(e));
      } else {
        allExts.add(cleanType);
      }
    });
    return allExts.has(ext);
  }

  const extensions =
    supportedExtensions[fileTypes as keyof typeof supportedExtensions] || [];
  return extensions.includes(ext);
}

export function dateTimeConvertToString(date?: Date) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  // 2012-02-20T17:00:00
}

//Convert Date Time
//VD: Return: 2018-07-21T14:00:00.000
export function toISOLocalString(date: any) {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  const localTimeMs = date.getTime() - offsetMs;
  const localTimeIsoString = new Date(localTimeMs).toISOString();
  return localTimeIsoString.slice(0, -1);
}

//setLocalStorageItem
export function setLocalStorageItem(key: string, value: any) {
  try {
    localStorage.setItem(key, JSON.stringify(value)); // Không cần removeItem trước khi set
  } catch (e) {}
}

//getLocalStorageItem
export function getLocalStorageItem<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
//removeLocalStorageItem
export function removeLocalStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {}
}

// Hàm tính thời gian còn lại
export function calculateRemainingTime(
  inputStartTime: string,
  inputEndTime: string
): string {
  const timeDiff =
    new Date(inputEndTime).getTime() - new Date(inputStartTime).getTime();
  if (timeDiff <= 0 || isNaN(timeDiff)) return '';

  const units = [
    { label: 'ngày', ms: 1000 * 60 * 60 * 24 },
    { label: 'giờ', ms: 1000 * 60 * 60 },
    { label: 'phút', ms: 1000 * 60 }
  ];

  let remaining = timeDiff;
  return units
    .map(({ label, ms }) => {
      const value = Math.floor(remaining / ms);
      remaining %= ms;
      return value > 0 ? `${value} ${label}` : null;
    })
    .filter(Boolean)
    .join(' ');
}

export function isCurrentTimeWithinRange(
  startTime: string | Date,
  endTime: string | Date
): boolean {
  const currentTime = Date.now();
  const startTimestamp = new Date(startTime).getTime();
  const endTimestamp = new Date(endTime).getTime();

  // Bảo vệ: Xác minh các giá trị thời gian hợp lệ
  if (isNaN(startTimestamp) || isNaN(endTimestamp)) {
    return false;
  }

  return currentTime >= startTimestamp && currentTime <= endTimestamp;
}

export function getFileExtension(fileName: string): string | undefined {
  if (!fileName) return undefined;
  const parts = fileName.split('.');
  return parts.length > 1 ? parts.pop()?.toLowerCase() : undefined;
}

export function normalizeGuidParam(id: string | null | undefined): string {
  return id && id.trim().toLowerCase() !== 'null' ? id : EMPTY_GUID;
}

export function convertEmptyStringsToNull(obj: any) {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    acc[key] = value === '' ? null : value;
    return acc;
  }, {} as any);
}

export function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Lấy ký tự đầu tiên viết hoa (Ví dụ: "Nguyễn Ngọc Sơn" -> "N")
export function getFirstCharUpper(
  value?: string | null,
  fallback = 'N/A'
): string {
  const trimmed = value?.trim();
  if (!trimmed) return fallback;
  return trimmed.charAt(0).toUpperCase();
}

// Hàm lấy chữ cái đầu tên (Ví dụ: "Nguyễn Ngọc Sơn" -> "NS")
export function getAvatarInitials(fullName: string): string {
  if (!fullName) return '';
  const names = fullName.trim().split(' ').filter(Boolean);
  if (names.length === 0) return '';
  if (names.length === 1) return getFirstCharUpper(names[0], '');
  return (
    getFirstCharUpper(names[0], '') +
    getFirstCharUpper(names[names.length - 1], '')
  );
}

/** Xóa dữ liệu localStorage của phiên đăng nhập, giữ lại ngôn ngữ đã chọn. */
export function clearSessionLocalStorage(): void {
  const lang = localStorage.getItem('lang');
  localStorage.clear();
  if (lang) {
    localStorage.setItem('lang', lang);
  }
}

export function toBooleanValue(value: any): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return !!value;
}
