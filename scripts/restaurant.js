
var already_found_restaurants = []

var search_lat = 35.913056
var search_lon = -79.051977
var rad = 0.025

// uses the Overpass API to get restaurants
async function getRestaurants(lat, lon, rad) {
    var lata = lat - rad
    var lona = lon - rad
    var latb = lat + rad
    var lonb = lon + rad

    var query = '[out:json][timeout:600][bbox:' + lata + ',' + lona + ',' + latb + ',' + lonb + '];nwr["amenity"="restaurant"];out center;';

    console.log("Getting restaurants...")

    var result = await fetch(
        "https://overpass-api.de/api/interpreter",
        {
            method: "POST",
            body: "data=" + encodeURIComponent(query),
        }
    ).then((data) => data.json());

    console.log("Found " + result.elements.length + " restaurants.");
    return result.elements;
}

// Returns the input list of restaurants, with the already found ones filtered out.
function filterRestaurants(all_restaurants) {
    return all_restaurants.filter(x => 'id' in x && !already_found_restaurants.includes(x.id))
}


function addToFoundRestaurants(restaurant) {
    if ('id' in x) {
        already_found_restaurants.push(restaurant.id)
    }
}

// the function that gets called when the update button is clicked
async function find_filter_update() {
    var unfoundlist = document.getElementById("unfoundlist")
    while (unfoundlist.lastChild) {
        unfoundlist.removeChild(unfoundlist.lastChild)
    }

    // + to convert the strings into numbers
    search_lat = +document.getElementById("latinput").value;
    search_lon = +document.getElementById("loninput").value;

    console.log(search_lat, search_lon);

    var restaurants = await getRestaurants(search_lat, search_lon, rad)
    var filtered_restaurants = filterRestaurants(restaurants)

    filtered_restaurants.forEach(element => {
        var box_text_prelink = "";
        var box_text_link = "";
        var box_text_postlink = "";
        if ("name" in element.tags) {
            box_text_prelink += element.tags.name;
        }
        else {
            box_text_prelink += "unnamed"
        }
        if ("addr:housenumber" in element.tags && "addr:street" in element.tags) {
            box_text_prelink += " (" + element.tags["addr:housenumber"] + " " + element.tags["addr:street"] + ")";
        }
        if ("opening_hours" in element.tags) {
            box_text_prelink += " open " + element.tags.opening_hours;
        }
        if ("website" in element.tags) {
            box_text_prelink += " (";
            box_text_link += element.tags.website;
            box_text_postlink += ")";
        }
        

        li = document.createElement("li");
        div = document.createElement("div");
        button = document.createElement("button");

        text_prelink = document.createTextNode(box_text_prelink);
        link = document.createElement("a");
        link.setAttribute("href", element.tags.website)
        link_text = document.createTextNode(box_text_link)
        link.appendChild(link_text);
        text_postlink = document.createTextNode(box_text_postlink);
        div.appendChild(text_prelink);
        div.appendChild(link);
        div.appendChild(text_postlink);
        li.appendChild(div);
        unfoundlist.appendChild(li);
    });
}

//document.getElementById("find").onclick = find_filter_update

// var result = await getRestaurants(35.913056, -79.051977, 0.025)
// result = filterRestaurants(result)
// result.elements.forEach(element => {
//     console.log(element.lat + ", " + element.lon);
// });