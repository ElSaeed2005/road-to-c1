const PUBLIC_BUILD = typeof globalThis !== 'undefined' && (globalThis as any).__ENPL_PUBLIC__ === true;

/* Private destinations. In the public copy (GitHub Pages) these stay empty so the
   Notion page and the Drive folders are never exposed. */
export const NOTION_URL = PUBLIC_BUILD ? '' : 'https://app.notion.com/p/A2-C1-434fb9d73bd181d985a8f8f4420e4085';
export const NOTION_TITLE = '📘 خطة الإنجليزي — من A2 لـ C1 (٢٣٢ يوم)';

export const DRIVE_URL = PUBLIC_BUILD ? '' : 'https://drive.google.com/drive/folders/1UGfG6TIhBa5kZ-lTNO1FzNjycDK-TpQs';

export const BACKEND_NOTION_URL = PUBLIC_BUILD ? '' : 'https://app.notion.com/p/NET-Backend-42dfb9d73bd181a794daff992d094beb';
export const BACKEND_NOTION_TITLE = 'الملف الكبير — تراك الباك اند (.NET Backend)';

/* public resource: free marketing + AI playbook */
export const YALLA_URL = 'https://yallagrow.online/learn/';
export const YALLA_LABEL = 'يالا جرو — التعلم';
