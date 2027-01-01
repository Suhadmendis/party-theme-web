-- Run once on the existing database (phpMyAdmin): the company row still holds the old details.
UPDATE company SET
  company_name = 'Party Theme',
  description  = 'We provide luxury balloon decor for birthdays, bridal and baby showers, gender reveals, corporate events, and more. Serving Colombo and surrounding areas.',
  about_text   = 'Party Theme is a balloon decor specialist based in Havelock Town, Colombo. We construct beautiful balloon garlands.',
  address_line1 = NULL, address_line2 = NULL,
  city = 'Havelock Town, Colombo', state = NULL, postal_code = NULL, country = 'LK',
  phone = '076 3755 585',
  service_area = 'Colombo and surrounding areas'
WHERE id = 1;
