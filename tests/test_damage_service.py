from backend.services.road_damage_service import RoadDamageService


video_path = "demo_videos/road/road_damage.mp4"

service = RoadDamageService()

service.start(
    video_path=video_path,
    bus_id="UE-104",
    location="Lucknow"
)

print("Road Damage Service Started")
print("--------------------------------")

for _ in range(20):

    response = service.get_current_road_damage()

    if not response["success"]:
        print(response)
        break

    print(f"\nFrame: {response['frame_number']}")

    print("Detections:")

    for detection in response["detections"]:
        print(detection)

    print("New Events:")

    for event in response["new_events"]:
        print(event)

    print("Active Events:")

    for event in response["active_events"]:
        print(event)

service.stop()

print("\nRoad Damage Service Stopped")