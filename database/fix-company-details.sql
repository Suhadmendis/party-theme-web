-- Replaces the old business details in the company record with Party Theme's.
-- Run once on the live database (cPanel > phpMyAdmin > SQL tab).
-- The quotation counter is not touched.
UPDATE company SET
  company_name  = 'Party Theme',
  tagline       = 'Make Your Parties Pop!',
  description   = 'We provide luxury balloon decor for birthdays, bridal and baby showers, gender reveals, corporate events, and more. Serving Colombo and surrounding areas.',
  about_text    = 'Party Theme is a balloon decor specialist based in Havelock Town, Colombo. We construct beautiful balloon garlands.',
  address_line1 = 'No. 658/1A, Havelock Road',
  city          = 'Colombo 6',
  state         = NULL,
  country       = 'LK',
  service_area  = 'Colombo and surrounding areas'
WHERE id = 1;
