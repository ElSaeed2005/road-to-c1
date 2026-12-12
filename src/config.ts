const PUBLIC_BUILD = typeof globalThis !== 'undefined' && (globalThis as any).__ENPL_PUBLIC__ === true;

/* Private destinations. In the public copy (GitHub Pages) these stay empty so the
   Notion page and the Drive folders are never exposed. */
export const NOTION_URL = '';
export const NOTION_TITLE = '📘 خطة الإنجليزي — من A2 لـ C1 (٢٣٢ يوم)';

export const DRIVE_URL = '';

export const BACKEND_NOTION_URL = '';
export const BACKEND_NOTION_TITLE = 'الملف الكبير — تراك الباك اند (.NET Backend)';

/* public resource: free marketing + AI playbook */
export const YALLA_URL = 'https://yallagrow.online/learn/';
export const YALLA_LABEL = 'يالا جرو — التعلم';
