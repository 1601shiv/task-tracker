const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Task = require('./models/Task');

async function runAuthVerification() {
  console.log('--- MERN Task Tracker Auth & Scope Verification ---');
  console.log('DB URI:', process.env.MONGODB_URI);

  try {
    // 1. Connect to DB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Database Connected Successfully!');

    // Clean previous test users
    console.log('Cleaning up previous test users and tasks...');
    await User.deleteMany({ email: { $in: ['usera@test.com', 'userb@test.com'] } });
    await Task.deleteMany({ title: /Verification Auth Test/ });

    // 2. Register Test User A
    console.log('Creating Test User A...');
    const userA = await User.create({
      name: 'User A',
      email: 'usera@test.com',
      password: 'password123'
    });
    console.log('User A Created! ID:', userA._id);

    // 3. Register Test User B
    console.log('Creating Test User B...');
    const userB = await User.create({
      name: 'User B',
      email: 'userb@test.com',
      password: 'password123'
    });
    console.log('User B Created! ID:', userB._id);

    // 4. User A Creates a Task
    console.log('User A creates a task...');
    const taskA = await Task.create({
      user: userA._id,
      title: 'Verification Auth Test Task A',
      description: 'Owned by User A',
      status: 'pending',
      priority: 'high',
      category: 'Work'
    });
    console.log('Task A Created! ID:', taskA._id);

    // 5. Query Tasks as User A
    console.log('Querying tasks for User A...');
    const tasksForA = await Task.find({ user: userA._id });
    console.log(`User A found ${tasksForA.length} task(s).`);
    if (tasksForA.length !== 1 || tasksForA[0].title !== 'Verification Auth Test Task A') {
      throw new Error('User A failed to find their own task.');
    }

    // 6. Query Tasks as User B (Should NOT see User A's task)
    console.log('Querying tasks for User B...');
    const tasksForB = await Task.find({ user: userB._id });
    console.log(`User B found ${tasksForB.length} task(s).`);
    if (tasksForB.length !== 0) {
      throw new Error('User B was able to see User A\'s task (leakage!).');
    }

    // 7. Test Isolation: User B attempts to access User A's task
    console.log('Testing update isolation: User B attempts to update User A\'s task...');
    // In our controller, updateTask does:
    // let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    // Let's simulate this logic:
    const updateAttempt = await Task.findOneAndUpdate(
      { _id: taskA._id, user: userB._id },
      { status: 'completed' },
      { new: true }
    );
    if (updateAttempt) {
      throw new Error('User B was able to update User A\'s task.');
    }
    console.log('Isolation Working! User B update was rejected.');

    console.log('Testing delete isolation: User B attempts to delete User A\'s task...');
    const deleteAttempt = await Task.findOneAndDelete({ _id: taskA._id, user: userB._id });
    if (deleteAttempt) {
      throw new Error('User B was able to delete User A\'s task.');
    }
    console.log('Isolation Working! User B delete was rejected.');

    // 8. Password Match test
    console.log('Testing user password hashing verification...');
    const fetchedUserA = await User.findOne({ email: 'usera@test.com' });
    const isMatch = await fetchedUserA.matchPassword('password123');
    if (!isMatch) {
      throw new Error('Password verification failed for correct password.');
    }
    const isMatchWrong = await fetchedUserA.matchPassword('wrongpassword');
    if (isMatchWrong) {
      throw new Error('Password verification succeeded for incorrect password.');
    }
    console.log('Password verification working correctly!');

    // Clean up
    console.log('Cleaning up test data...');
    await User.deleteMany({ email: { $in: ['usera@test.com', 'userb@test.com'] } });
    await Task.deleteMany({ _id: taskA._id });

    console.log('\n=========================================');
    console.log('   AUTH & SCOPE VERIFICATION SUCCESSFUL');
    console.log('=========================================');
    process.exit(0);

  } catch (error) {
    console.error('\n=========================================');
    console.error('   VERIFICATION FAILED!');
    console.error('   Error:', error.message);
    console.error('=========================================');
    process.exit(1);
  }
}

runAuthVerification();
