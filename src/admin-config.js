// The forms shown in the admin (Sveltia CMS). Each one edits a file in src/data.
const both = (name, label, options = {}) => [
  { name: `${name}_en`, label: `${label} (English)`, widget: 'string', ...options },
  { name: `${name}_fr`, label: `${label} (French)`, widget: 'string', ...options },
];
const time = { widget: 'string', pattern: ['^([01][0-9]|2[0-3]):[0-5][0-9]$', 'Write the time like 09:30'] };
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const serviceList = (name, label) => ({
  name, label, label_singular: 'Service', widget: 'list', required: false, collapsed: true, summary: '{{name_en}}',
  fields: [
    ...both('name', 'Name'),
    { name: 'article', label: 'Linked article', widget: 'relation', collection: 'articles', value_field: '{{slug}}', display_fields: ['title_en'], search_fields: ['title_en'], required: false },
    { name: 'tag', label: 'Small label on the right', widget: 'select', required: false, options: [{ label: 'Fertility & IVF', value: 'fertility' }, { label: 'Gynecology', value: 'gynecology' }] },
  ],
});

export default {
  load_config_file: false,
  // Used when signing in with GitHub; not needed while working locally.
  backend: { name: 'github', repo: 'alinChiarEl/daianadrutaclaude', branch: 'main', auth_methods: ['token'] },
  media_folder: 'public/uploads',
  public_folder: '/uploads',
  // Uploaded pictures are made smaller and saved as WebP.
  media_libraries: { default: { config: { slugify_filename: true, transformations: { raster_image: { format: 'webp', quality: 82, width: 1600, height: 1600 } } } } },
  slug: { encoding: 'ascii', clean_accents: true },
  editor: { preview: false },
  collections: [
    {
      name: 'articles', label: 'Articles', label_singular: 'Article',
      folder: 'src/data/articles', extension: 'json', format: 'json', create: true,
      identifier_field: 'title_en', slug: '{{title_en}}', summary: '{{title_en}}',
      fields: [
        ...both('title', 'Title'),
        { name: 'cover', label: 'Cover picture', widget: 'image', required: false, accept: 'image/jpeg,image/png,image/webp', hint: 'Optional. Used for both languages. A wide picture works best.' },
        { name: 'order', label: 'Position in the list', widget: 'number', value_type: 'int', min: 1, default: 10, hint: '1 comes first.' },
        { name: 'draft', label: 'Show the "awaiting medical review" label', widget: 'boolean', default: true, required: false },
        ...both('summary', 'Short summary', { widget: 'text' }),
        ...both('body', 'Text', { widget: 'markdown', buttons: ['bold', 'italic', 'link', 'heading-two', 'heading-three', 'bulleted-list', 'numbered-list'], editor_components: [] }),
      ],
    },
    {
      name: 'website', label: 'Website',
      files: [
        {
          name: 'settings', label: 'Practice details', file: 'src/data/settings.json', format: 'json',
          fields: [
            { name: 'whatsapp', label: 'WhatsApp number', widget: 'string', hint: 'With the country code, for example +40 722 249 825', pattern: ['^\\+[0-9 ]{9,20}$', 'Start with + and the country code, then digits only'] },
            { name: 'open', label: 'Opening time', ...time },
            { name: 'close', label: 'Closing time', ...time },
            { name: 'closed_day', label: 'Day off', widget: 'select', options: days.map((label, i) => ({ label, value: String(i + 1) })), hint: 'If you change it, also update the schedule answer in the FAQ.' },
            { name: 'address', label: 'Practice address', widget: 'string' },
            { name: 'address_is_placeholder', label: 'Show the "placeholder address" label', widget: 'boolean', required: false },
          ],
        },
        {
          name: 'services', label: 'Services', file: 'src/data/services.json', format: 'json',
          fields: [
            ...both('updated', 'Last updated'),
            serviceList('fertility', 'Fertility & IVF'),
            serviceList('procedures', 'Procedures'),
            serviceList('pregnancy', 'Pregnancy'),
            serviceList('gynecology', 'Gynecology'),
          ],
        },
        {
          name: 'faq', label: 'FAQ', file: 'src/data/faq.json', format: 'json',
          fields: [{
            name: 'items', label: 'Questions', label_singular: 'Question', widget: 'list', collapsed: true, summary: '{{q_en}}',
            fields: [
              ...both('q', 'Question'),
              ...both('a', 'Answer', { widget: 'text' }),
              { name: 'extra', label: 'Show under the answer', widget: 'select', default: 'none', options: [{ label: 'Nothing', value: 'none' }, { label: 'Weekly schedule', value: 'schedule' }, { label: 'WhatsApp button', value: 'whatsapp' }] },
            ],
          }],
        },
      ],
    },
  ],
};
