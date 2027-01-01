import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
world = (ROOT/'ima-ui/public/world.html').read_text()
store = (ROOT/'ima-ui/src/StoreCommunity.jsx').read_text()

def test_back_matches_front_silhouette():
    assert 'BACK, matching her front' in world
    assert 'getImageData' in world and 'putImageData' in world
    assert 'g.ellipse(256,265,105,205' not in world  # old painted ellipse gone
    assert 'centre back seam' in world

def test_buildings_have_gaps_and_alleys():
    assert 'towerClear' in world and 'PLACE_ANGLES' in world
    assert 'Alleys BETWEEN her buildings' in world
    assert 'BoxGeometry(8.2,7,7.4)' in world

def test_quest_route_between_buildings():
    assert 'function questRoute' in world and 'routeBlocked' in world
    assert 'quadratic through plaza-side' not in world
    assert 'questRoute(qt)' in world  # minimap same route

def test_community_has_no_editor():
    community = store[store.index('export function CommunityTab'):]
    assert 'living-photo' not in community
    assert 'photo-banner' not in community

if __name__ == '__main__':
    for name, fn in list(globals().items()):
        if name.startswith('test_'):
            fn(); print('ok', name)
