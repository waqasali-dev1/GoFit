-- Pakistani (Desi) cuisine preference + food bank.
-- Run once in the Supabase SQL editor. Safe to run again — it replaces
-- all existing region='sa' meals with the Pakistani set below.
--
-- meal_library.region: 'intl' (default) or 'sa' (South Asian / Pakistani).
-- user_settings.meal_pref: 'all' | 'sa' | 'intl' — controls which meals a user sees.

alter table public.meal_library add column if not exists region text not null default 'intl';

create table if not exists public.user_settings (
  user_id uuid primary key,
  days text,
  train_goal text,
  session_minutes text,
  equipment text,
  level text,
  calorie_pace text,
  clinician_review text,
  vegetarian boolean not null default false,
  nutrition_day text,
  meal_choices jsonb,
  meal_pref text not null default 'all',
  updated_at timestamptz not null default now()
);

alter table public.user_settings add column if not exists meal_pref text not null default 'all';

-- Pakistani staples. Values are per 100 g cooked unless piece_name/piece_grams is set.
insert into public.food_library (id, name, kcal, protein, carbs, fat, piece_name, piece_grams) values
('chth','Chicken thigh (skinless, cooked)',196,26,0,11,null,null),
('chk','Chicken breast (cooked)',165,31,0,3.6,null,null),
('mot','Mutton / lamb (cooked)',280,25,0,19,null,null),
('bef','Lean beef (cooked)',200,27,0,10,null,null),
('hale','Haleem (cooked)',120,8,14,5,null,null),
('pay','Paya / trotters (cooked)',110,9,1,8,null,null),
('yak','Yakhni / meat broth (cooked)',95,10,2,5,null,null),
('cdal','Chana dal (cooked)',120,7,20,0.5,null,null),
('sag','Saag / leafy greens (cooked)',70,3,11,1.5,null,null),
('pan','Paneer',265,18,3,20,null,null),
('bas','Basmati rice (cooked)',120,3.5,25.6,0.4,null,null),
('ric','Rice (cooked)',130,2.7,28,0.3,null,null),
('rot','Whole-wheat chapati / roti',140,5,24,2.5,'roti',45),
('prh','Whole-wheat paratha',260,7,35,10,'paratha',80),
('nan','Garlic naan',300,8,55,4,'naan',90),
('pur','Puri (fried)',300,7,50,10,'puri',60),
('poh','Poha / flattened rice (cooked)',130,3,27,2,null,null),
('pn','Roasted peanuts',550,25,14,46,null,null),
('cur','Curd / dahi',60,3.5,4,3.5,null,null),
('cor','Sweet corn (cooked)',96,3.4,21,1.5,null,null),
('smo','Samosa (fried)',300,6,30,17,'samosa',80),
('pak','Vegetable pakora (fried)',280,5,25,16,'pakora',50)
on conflict (id) do update set
  name = excluded.name, kcal = excluded.kcal, protein = excluded.protein,
  carbs = excluded.carbs, fat = excluded.fat,
  piece_name = excluded.piece_name, piece_grams = excluded.piece_grams;

-- Pakistani desi meals. protein_id/carb_id reference food_library or the app's
-- built-in foods (egg, gy, chk, bef, cod, shr, len, dat, app, ban, wrp, brd, ric);
-- extras reference the built-in extras (veg, oil, curd, gh, av, alm, bn).
delete from public.meal_library where region = 'sa';

insert into public.meal_library (id, slot, title, emoji, vegetarian, protein_id, carb_id, extras, tip, region) values
-- Breakfast
('sa-b1','b','Egg bhurji & roti','🍳',false,'egg','rot','{veg,gh}','Scramble the eggs with onion, tomato and spices, then serve with warm rotis.','sa'),
('sa-b2','b','Anda paratha & dahi','🥞',false,'egg','prh','{curd}','Stuff or serve the paratha with a fried egg; dahi on the side.','sa'),
('sa-b3','b','Laccha paratha & dahi','🥞',true,'cur','prh','{gh}','Shallow-fry the flaky laccha paratha and pair with dahi.','sa'),
('sa-b4','b','Paya & khameeri roti','🍖',false,'pay','rot','{veg,oil}','Slow-cooked paye with ginger, garlic and garam masala; khameeri roti on the side.','sa'),
('sa-b5','b','Masala omelette & toast','🍳',false,'egg','brd','{veg}','Whisk onion, tomato, green chili and coriander into the eggs.','sa'),
('sa-b6','b','Chana dal & rice','🥘',true,'cdal','bas','{veg,oil}','Temper the chana dal with garlic, cumin and dried red chili; serve over rice.','sa'),
-- Morning snack
('sa-s1','s1','Roasted chana & fruit','🫘',true,'chp','app','{curd}','Roast the chana until crisp and salt it lightly. Curd on the side.','sa'),
('sa-s2','s1','Dahi & banana','🍌',true,'gy','ban','{}','A simple desi yogurt bowl. Add roasted chana for crunch.','sa'),
('sa-s3','s1','Bun kebab & dahi','🌯',false,'mot','brd','{veg}','Grill or bake the patty; load the bun with onion, tomato and mint chutney.','sa'),
('sa-s4','s1','Samosa & dahi','🥟',true,'cur','smo','{}','Bake or air-fry the samosas; serve with dahi and tamarind chutney.','sa'),
('sa-s5','s1','Chana chaat & dahi','🥗',true,'chp','app','{veg}','Toss chickpeas with onion, tomato, chaat masala and lemon; dahi on the side.','sa'),
('sa-s6','s1','Boiled egg & fruit','🥚',false,'egg','app','{}','Boil a batch ahead; pair with any seasonal fruit.','sa'),
-- Lunch
('sa-l1','l','Chicken karahi & rice','🍛',false,'chk','bas','{veg,oil}','Simmer chicken in tomato, ginger, garlic and garam masala; serve over basmati.','sa'),
('sa-l2','l','Yakhni pulao & raita','🍚',false,'mot','bas','{veg,curd}','Cook the rice in a light mutton yakhni stock with whole spices; raita on the side.','sa'),
('sa-l3','l','Haleem & khameeri roti','🍲',false,'hale','rot','{veg,oil}','Slow-cooked wheat, meat and lentil stew; finish with fried onion and lemon.','sa'),
('sa-l4','l','Chicken biryani','🍛',false,'chk','bas','{veg,oil}','Layer basmati with marinated chicken, saffron and fried onions.','sa'),
('sa-l5','l','Beef biryani','🥩',false,'bef','bas','{veg,oil}','Layer basmati with spiced beef mince or cubes, saffron and fried onions.','sa'),
('sa-l6','l','Chicken tikka & naan','🍢',false,'chk','nan','{veg,oil}','Char the tikka in a hot pan or grill; naan on the side.','sa'),
('sa-l7','l','Mutton qeema matar & rice','🥩',false,'mot','bas','{veg,oil}','Brown the qeema with onion, tomato, peas and potatoes.','sa'),
('sa-l8','l','Saag gosht & roti','🥬',false,'mot','rot','{veg,oil}','Wilt the saag into the mutton curry; serve with hot rotis.','sa'),
('sa-l9','l','Aloo gosht & rice','🍲',false,'mot','bas','{veg,oil}','Simmer the mutton with potatoes, onion and whole spices until tender.','sa'),
('sa-l10','l','Chana masala & rice','🥘',true,'chp','bas','{veg,oil}','Simmer chickpeas in onion-tomato masala with amchur or lemon.','sa'),
('sa-l11','l','Fish curry & rice','🐟',false,'cod','bas','{veg,oil}','Simmer the fish in onion-tomato masala with turmeric and chili.','sa'),
('sa-l12','l','Prawn masala & rice','🦐',false,'shr','bas','{veg,oil}','Sear the prawns in onion-tomato masala with coconut.','sa'),
('sa-l13','l','Beef seekh kebab & roti','🍢',false,'bef','rot','{veg,oil}','Lean beef + spices, grilled or baked; roti and salad.','sa'),
('sa-l14','l','Grilled chicken, rice & salad','🍗',false,'chk','bas','{veg}','Skinless grilled breast with measured oil — the lighter option.','sa'),
-- Pre / post-workout snack
('sa-t1','s2','Banana & dahi','🍌',true,'gy','ban','{}','Fast carbs with protein — ideal after training.','sa'),
('sa-t2','s2','Dates & roasted chana','🌴',true,'chp','dat','{}','Quick energy plus plant protein. Keep portions moderate.','sa'),
('sa-t3','s2','Boiled egg & fruit','🥚',false,'egg','app','{}','Boil a batch ahead; pair with any seasonal fruit.','sa'),
('sa-t4','s2','Grilled chicken roll','🌯',false,'chk','wrp','{veg}','Grilled chicken, not fried; light sauce and extra salad.','sa'),
('sa-t5','s2','Chicken sandwich','🥪',false,'chk','brd','{veg}','Whole-grain bread, grilled chicken, light mayo.','sa'),
('sa-t6','s2','Chicken corn soup','🍲',false,'chk','cor','{veg}','Light broth with extra vegetables; skip the cream.','sa'),
('sa-t7','s2','Tandoori chicken & roti','🍗',false,'chk','rot','{veg}','Tandoori-style chicken with a small roti — light post-workout option.','sa'),
-- Dinner
('sa-d1','d','Chicken yakhni & rice','🍗',false,'chk','bas','{veg,oil}','Home-style chicken yakhni with onion, tomato and whole spices.','sa'),
('sa-d2','d','Daal & rice & kachumber','🍚',true,'len','bas','{veg,oil}','Temper the daal with garlic, cumin and dried red chili.','sa'),
('sa-d3','d','Beef kofta curry & rice','🍲',false,'bef','bas','{veg,oil}','Simmer the koftas in onion-tomato masala until tender.','sa'),
('sa-d4','d','Egg curry & roti','🍳',false,'egg','rot','{veg,oil}','Simmer boiled eggs in a light onion-tomato masala; serve with rotis.','sa'),
('sa-d5','d','Anda fried rice','🍚',false,'egg','ric','{veg,oil}','Wok-fried rice with egg, onion, tomato and soy sauce.','sa'),
('sa-d6','d','Mutton nihari & roti','🍖',false,'mot','rot','{veg,oil}','Slow-cooked mutton stew — skim the fat and serve with lemon.','sa'),
('sa-d7','d','Chicken reshmi kebab & rice','🍢',false,'chk','bas','{veg,oil}','Grilled kebab in a light yogurt marinade; rice on the side.','sa'),
('sa-d8','d','Chapli kebab & roti','🥩',false,'bef','rot','{veg,oil}','Baked or air-fried chapli kebab with roti and salad.','sa'),
('sa-d9','d','Chicken tikka, roti & salad','🍗',false,'chk','rot','{veg}','Less-oil option: tandoori-style tikka with chapati, not naan.','sa'),
('sa-d10','d','Beef bhuna gosht & roti','🍲',false,'bef','rot','{veg,oil}','Slow-browned beef in a thick onion-tomato masala; roti on the side.','sa')
on conflict (id) do update set
  slot = excluded.slot, title = excluded.title, emoji = excluded.emoji,
  vegetarian = excluded.vegetarian, protein_id = excluded.protein_id,
  carb_id = excluded.carb_id, extras = excluded.extras,
  tip = excluded.tip, region = excluded.region;
