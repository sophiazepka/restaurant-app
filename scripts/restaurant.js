
var already_found_restaurants = []
var restaurants_in_range = []

var search_lat = 35.91250632832842
var search_lon = -79.05127603843898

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

    // sort by straight distance
    console.log(result.elements[0]);
    result.elements.sort((a, b) => {
        var alatlon = getLatLon(a);
        var blatlon = getLatLon(b);
        var adist = Math.sqrt(Math.pow(alatlon[0] - lat, 2) + Math.pow(alatlon[1] - lon, 2));
        var bdist = Math.sqrt(Math.pow(blatlon[0] - lat, 2) + Math.pow(blatlon[1] - lon, 2));
        return adist - bdist;
    })
    console.log(result.elements[0]);

    console.log("Found " + result.elements.length + " restaurants.");
    return result.elements;
}

// Returns [lat, lon] of the given restaurant element.
function getLatLon(element) {
    if ("lat" in element && "lon" in element) {
        return [+element.lat, +element.lon];
    }
    if ("center" in element && "lat" in element.center && "lon" in element.center) {
        return [+element.center.lat, +element.center.lon]
    }
    console.log("unable to get lat/lon of " + element);
    return [0, 0]
}

// Returns the input list of restaurants, with the already found ones filtered out.
function filterRestaurants(all_restaurants) {
    return all_restaurants.filter(x => 'id' in x && !already_found_restaurants.includes(x.id))
    //return all_restaurants.filter(x => 'id' in x && !already_found_restaurants.some(y => 'id' in y && y.id == x.id))
    //return all_restaurants.filter(x => !already_found_restaurants.includes(x))
}
function filterUnvisitedRestaurants(all_restaurants) {
    return all_restaurants.filter(x => 'id' in x && already_found_restaurants.includes(x.id))
}


function addToFoundRestaurants(id) {
    // if ('id' in restaurant) {
    //     already_found_restaurants.push(restaurant.id)
    // }
    already_found_restaurants.push(id);
}

// the function that gets called when the update button is clicked
async function find_filter_update() {
    clear_list();

    // + to convert the strings into numbers
    search_lat = +document.getElementById("latinput").value;
    search_lon = +document.getElementById("loninput").value;

    restaurants_in_range = await getRestaurants(search_lat, search_lon, rad);

    reload_list();
}

function clear_list() {
    var unfoundlist = document.getElementById("unfoundlist")
    while (unfoundlist.lastChild) {
        unfoundlist.removeChild(unfoundlist.lastChild)
    }
    var foundlist = document.getElementById("foundlist")
    while (foundlist.lastChild) {
        foundlist.removeChild(foundlist.lastChild)
    }
}

function reload_list() {
    clear_list();

    var unfoundlist = document.getElementById("unfoundlist")
    var foundlist = document.getElementById("foundlist")
    var filtered_restaurants = filterRestaurants(restaurants_in_range)
    var unvisited_restaurants = filterUnvisitedRestaurants(restaurants_in_range)

    filtered_restaurants.forEach(element => {
        if ("id" in element) {
            var li = document.createElement("li");
            var div = document.createElement("div");
            
            var button = document.createElement("button");
            var button_text = document.createTextNode("Mark As Found");
            button.setAttribute("id", element.id);
            button.setAttribute("onclick", "mark_as_found(" + element.id + ");")
            button.appendChild(button_text);
            div.appendChild(button);

            var restaurant = restaurant_text(element);
            div.appendChild(restaurant);
            
            li.appendChild(div);
            unfoundlist.appendChild(li);
        }
    });

    unvisited_restaurants.forEach(element => {
        if ("id" in element) {
            var li = document.createElement("li");
            var div = document.createElement("div");

            var restaurant = restaurant_text(element);
            div.appendChild(restaurant);
            
            li.appendChild(div);
            foundlist.appendChild(li);
        }
    });
}

function restaurant_text(element) {
    var rdiv = document.createElement("div");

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

            text_prelink = document.createTextNode(box_text_prelink);
            link = document.createElement("a");
            link.setAttribute("href", element.tags.website)
            link_text = document.createTextNode(box_text_link)
            link.appendChild(link_text);
            text_postlink = document.createTextNode(box_text_postlink);
            
            rdiv.appendChild(text_prelink);
            rdiv.appendChild(link);
            rdiv.appendChild(text_postlink);
    
    return rdiv;
}

function mark_as_found(id) {
    addToFoundRestaurants(id)
    reload_list();
}

//document.getElementById("find").onclick = find_filter_update

// var result = await getRestaurants(35.913056, -79.051977, 0.025)
// result = filterRestaurants(result)
// result.elements.forEach(element => {
//     console.log(element.lat + ", " + element.lon);
// });