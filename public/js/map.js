const hasCoords = coordinates.length === 2;

const map = new mapboxgl.Map({
        accessToken: mapToken,
        container: 'map',
        style: 'mapbox://styles/mapbox/standard', // Use the standard style for the map
        projection: 'globe', // display the map as a globe
        zoom:  9, // initial zoom level, 0 is the world view, higher values zoom in
        center: hasCoords ? coordinates : [78.9, 22.5], // center the map on this longitude and latitude
    });

    map.addControl(new mapboxgl.NavigationControl());
    map.scrollZoom.disable();

    if (hasCoords) {
    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coordinates)
        .addTo(map);
}

    