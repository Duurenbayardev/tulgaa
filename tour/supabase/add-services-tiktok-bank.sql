-- Add services, tiktok, and bank info columns to site_settings
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS tiktok text not null default '',
  ADD COLUMN IF NOT EXISTS bank_name text not null default 'Хаан банк',
  ADD COLUMN IF NOT EXISTS bank_account_name text not null default 'Аяллын гүүр ХХК',
  ADD COLUMN IF NOT EXISTS bank_account_number text not null default '5027647688',
  ADD COLUMN IF NOT EXISTS bank_iban text not null default '14000500 5027647688',
  ADD COLUMN IF NOT EXISTS services jsonb not null default '[
    {"title":"Тансаг зочид буудал","description":"Гэр, зочид буудал, амралтын газрууд","expandedDescription":"Бид таны аяллын үеэр тухтай, цэвэрхэн зочид буудал, амралтын газруудыг сонгон байршуулдаг. 4 одны стандартад нийцсэн үйлчилгээг хүргэнэ.","icon":"🏕️"},
    {"title":"Хувийн аялал","description":"Мэргэжлийн хөтөч, жолоочтой аялал","expandedDescription":"Таны хүсэлтээр мэргэжлийн хөтөч, жолоочтой хувийн аяллыг зохион байгуулдаг. Групп болон хувийн аяллын сонголттой.","icon":"🚙"},
    {"title":"Соёлын арга хэмжээ","description":"Наадам, ёс заншлын тусгай үзүүлбэр","expandedDescription":"Монголын уламжлалт соёл, ёс заншилтай танилцах тусгай хөтөлбөрүүд. Наадам, цагаан сар болон бусад баяруудад оролцох боломжтой.","icon":"🎭"},
    {"title":"Агаарын аялал","description":"Говь, Алтайн нуруугаар нисэх","expandedDescription":"Монголын үзэсгэлэнт байгалийг агаараас үзэх нислэгт аялал. Говь, Алтай, Хөвсгөл зэрэг бүс нутгуудаар нислэг хийнэ.","icon":"✈️"}
  ]'::jsonb;
