-- Sample colleges
INSERT INTO colleges (name, location, course, fee) VALUES ('ABC Engineering College', 'Hyderabad', 'Computer Science', 120000);
INSERT INTO colleges (name, location, course, fee) VALUES ('XYZ Institute of Technology', 'Bangalore', 'Electronics', 100000);
INSERT INTO colleges (name, location, course, fee) VALUES ('Sunrise Business School', 'Chennai', 'MBA', 150000);
INSERT INTO colleges (name, location, course, fee) VALUES ('Greenfield Medical College', 'Hyderabad', 'MBBS', 250000);

-- Sample favorites
INSERT INTO favorites (user_id, college_id) VALUES (1, 1);
INSERT INTO favorites (user_id, college_id) VALUES (1, 2);

-- Sample reviews
INSERT INTO reviews (user_id, college_id, rating, comment) VALUES (1, 1, 5, 'Excellent College!');
INSERT INTO reviews (user_id, college_id, rating, comment) VALUES (1, 2, 4, 'Good College, nice faculty');
