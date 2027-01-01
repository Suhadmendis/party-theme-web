<?php
// Helpers for talking to the Cloudinary Admin API.

// Escapes a user's text for use inside a Cloudinary search expression.
// Without this, characters such as spaces, quotes or brackets change the
// filter or break the search.
function cloudinary_escape_term(string $text): string
{
    $text = trim(preg_replace('/\s+/u', ' ', $text));
    return preg_replace('/([\\\\!(){}\[\]*^~?:=&<>"\'\s\/+\-|])/u', '\\\\$1', $text);
}

function cloudinary_search_expression(string $query): string
{
    $term = cloudinary_escape_term($query);
    return "resource_type:image AND (metadata.name:{$term}* OR metadata.description:{$term}*)";
}
